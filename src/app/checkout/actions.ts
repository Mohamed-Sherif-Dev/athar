"use server";

import { createClient as createServiceClient } from "@supabase/supabase-js";
import { z } from "zod";
import { getPublicEnv, getServerEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "الاسم الكامل مطلوب."),
  email: z.string().trim().email("البريد الإلكتروني غير صحيح."),
  phone: z
    .string()
    .trim()
    .regex(/^\+[1-9]\d{7,14}$/, "أدخل رقم هاتف دولي صحيح مثل +966501234567."),
  countryCode: z.enum(["SA", "AE", "KW", "QA", "BH", "OM"]),
  city: z.string().trim().min(2, "المدينة مطلوبة."),
  district: z.string().trim().optional(),
  streetLine: z.string().trim().min(3, "عنوان الشارع مطلوب."),
  couponCode: z.string().trim().optional(),
  items: z
    .array(
      z.object({
        variantId: z.string().uuid(),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1, "حقيبة التسوق فارغة."),
});

export type CheckoutActionResult =
  | {
      readonly ok: true;
      readonly orderNumber: string;
      readonly totalInCurrency: number;
      readonly currencyCode: string;
    }
  | {
      readonly ok: false;
      readonly error: string;
    };

export async function createServerOrder(
  rawInput: unknown,
): Promise<CheckoutActionResult> {
  const parsed = checkoutSchema.safeParse(rawInput);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "بيانات الطلب غير مكتملة.";
    return { ok: false, error: firstIssue };
  }

  const input = parsed.data;
  const { NEXT_PUBLIC_SUPABASE_URL } = getPublicEnv();
  const { SUPABASE_SERVICE_ROLE_KEY } = getServerEnv();

  // Authenticated user if logged in (optional for guest checkout)
  const userSupabase = await createClient();
  const {
    data: { user },
  } = await userSupabase.auth.getUser();

  // Server-only privileged client for authoritative pricing & order insert
  const adminDb = createServiceClient(
    NEXT_PUBLIC_SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  // 1. Load country & currency config (separate queries to avoid nested FK errors)
  const { data: country, error: countryErr } = await adminDb
    .from("countries")
    .select("code, currency_code, vat_rate")
    .eq("code", input.countryCode)
    .eq("is_active", true)
    .maybeSingle();

  if (countryErr) {
    console.error("[checkout] countries query failed:", countryErr.message);
    return { ok: false, error: `تعذّر التحقق من بيانات الدولة: ${countryErr.message}` };
  }

  if (!country) {
    return { ok: false, error: "الدولة المختارة غير متاحة حاليًا." };
  }

  const { data: currencyRow, error: currencyErr } = await adminDb
    .from("currencies")
    .select("rate_from_sar, decimals")
    .eq("code", country.currency_code)
    .maybeSingle();

  if (currencyErr) {
    console.error("[checkout] currencies query failed:", currencyErr.message);
  }

  const rateFromSar = Number(currencyRow?.rate_from_sar ?? 1);
  const decimals = Number(currencyRow?.decimals ?? 2);
  const vatRate = Number(country.vat_rate ?? 0);

  // 2. Load authoritative variants & inventory directly from DB
  const variantIds = input.items.map((i) => i.variantId);
  const { data: variants, error: varErr } = await adminDb
    .from("product_variants")
    .select(
      `
      id, sku, label_ar, label_en, price_sar, is_active, deleted_at,
      product:products (
        id, name_ar, name_en, status, deleted_at,
        brand:brands!products_brand_id_fkey ( name_ar, name_en )
      ),
      inventory ( quantity_on_hand, quantity_reserved )
      `,
    )
    .in("id", variantIds);

  if (varErr || !variants || variants.length !== variantIds.length) {
    return { ok: false, error: "أحد المنتجات غير متوفر أو تم حذفه." };
  }

  let subtotalSar = 0;
  const orderItemsPayload: Array<Record<string, unknown>> = [];

  for (const reqItem of input.items) {
    const v = variants.find((row) => String(row.id) === reqItem.variantId);
    const prod = v
      ? Array.isArray(v.product)
        ? v.product[0]
        : v.product
      : null;

    if (!v || !prod || !v.is_active || v.deleted_at || prod.deleted_at || prod.status !== "active") {
      return { ok: false, error: "أحد الأحجام المختارة لم يعد متاحًا." };
    }

    const inv = Array.isArray(v.inventory) ? v.inventory[0] : v.inventory;
    const available = Math.max(
      0,
      Number(inv?.quantity_on_hand ?? 0) - Number(inv?.quantity_reserved ?? 0),
    );

    if (reqItem.quantity > available) {
      return {
        ok: false,
        error: `الكمية المطلوبة من «${prod.name_ar}» غير متوفرة (المتبقي: ${available}).`,
      };
    }

    const unitPriceSar = Number(v.price_sar);
    const lineTotalSar = Math.round(unitPriceSar * reqItem.quantity * 1000) / 1000;
    subtotalSar += lineTotalSar;

    const brand = Array.isArray(prod.brand) ? prod.brand[0] : prod.brand;

    orderItemsPayload.push({
      product_id: prod.id,
      variant_id: v.id,
      sku_snapshot: String(v.sku),
      brand_name_ar_snapshot: String(brand?.name_ar ?? "أثَـر"),
      brand_name_en_snapshot: String(brand?.name_en ?? "ATHAR"),
      product_name_ar_snapshot: String(prod.name_ar),
      product_name_en_snapshot: String(prod.name_en),
      variant_label_ar_snapshot: String(v.label_ar),
      variant_label_en_snapshot: String(v.label_en),
      unit_price_sar: unitPriceSar,
      quantity: reqItem.quantity,
      line_total_sar: lineTotalSar,
    });
  }

  // 3. Optional Coupon Validation (server-side only)
  let discountSar = 0;
  let couponId: string | null = null;
  let couponCodeSnapshot: string | null = null;

  if (input.couponCode && input.couponCode.length > 0) {
    const normalized = input.couponCode.toUpperCase();
    const { data: coupon } = await adminDb
      .from("coupons")
      .select("id, code, discount_type, discount_value, min_order_sar, max_discount_sar, usage_limit, usage_count, is_active")
      .ilike("code", normalized)
      .eq("is_active", true)
      .maybeSingle();

    if (!coupon) {
      return { ok: false, error: "رمز الكوبون غير صحيح أو غير فعّال." };
    }

    if (subtotalSar < Number(coupon.min_order_sar)) {
      return {
        ok: false,
        error: `الحد الأدنى لاستخدام هذا الكوبون هو ${Number(coupon.min_order_sar).toFixed(2)} ر.س.`,
      };
    }

    if (coupon.usage_limit !== null && Number(coupon.usage_count) >= Number(coupon.usage_limit)) {
      return { ok: false, error: "تم استهلاك الحد الأقصى لهذا الكوبون." };
    }

    if (coupon.discount_type === "percentage") {
      discountSar = subtotalSar * (Number(coupon.discount_value) / 100);
      if (coupon.max_discount_sar !== null) {
        discountSar = Math.min(discountSar, Number(coupon.max_discount_sar));
      }
    } else {
      discountSar = Math.min(subtotalSar, Number(coupon.discount_value));
    }

    discountSar = Math.round(discountSar * 1000) / 1000;
    couponId = String(coupon.id);
    couponCodeSnapshot = String(coupon.code);
  }

  // 4. Shipping & VAT calculation (reference flat GCC shipping rule before live carrier API)
  const taxableSar = Math.max(0, subtotalSar - discountSar);
  const shippingSar = input.countryCode === "SA" ? (taxableSar >= 500 ? 0 : 35) : 65;
  const taxSar = Math.round((taxableSar * (vatRate / 100)) * 1000) / 1000;
  const totalSar = Math.round((taxableSar + shippingSar + taxSar) * 1000) / 1000;

  const factor = 10 ** decimals;
  const totalInCurrency = Math.round((totalSar * rateFromSar + Number.EPSILON) * factor) / factor;

  const orderNumber = `ATH-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

  // 5. Insert Order + Snapshot Items
  const { data: createdOrder, error: orderErr } = await adminDb
    .from("orders")
    .insert({
      order_number: orderNumber,
      user_id: user?.id ?? null,
      customer_email: input.email,
      customer_phone: input.phone,
      country_code: input.countryCode,
      currency_code: String(country.currency_code),
      exchange_rate_from_sar: rateFromSar,
      subtotal_sar: subtotalSar,
      discount_sar: discountSar,
      shipping_sar: shippingSar,
      tax_sar: taxSar,
      total_sar: totalSar,
      total_in_currency: totalInCurrency,
      coupon_id: couponId,
      coupon_code_snapshot: couponCodeSnapshot,
      status: "pending",
      shipping_address_snapshot: {
        recipient_name: input.fullName,
        phone: input.phone,
        country_code: input.countryCode,
        city: input.city,
        district: input.district ?? null,
        street_line: input.streetLine,
      },
    })
    .select("id")
    .single();

  if (orderErr || !createdOrder) {
    return { ok: false, error: "تعذّر تسجيل الطلب في قاعدة البيانات." };
  }

  const itemsWithOrder = orderItemsPayload.map((item) => ({
    ...item,
    order_id: createdOrder.id,
  }));

  const { error: itemsErr } = await adminDb
    .from("order_items")
    .insert(itemsWithOrder);

  if (itemsErr) {
    return { ok: false, error: "تم إنشاء الطلب لكن تعذّر حفظ بنود المنتجات." };
  }

  if (couponId) {
    await adminDb.from("coupon_redemptions").insert({
      coupon_id: couponId,
      order_id: createdOrder.id,
      user_id: user?.id ?? null,
      discount_applied_sar: discountSar,
    });
  }

  return {
    ok: true,
    orderNumber,
    totalInCurrency,
    currencyCode: String(country.currency_code),
  };
}
"use server";

import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const TrackOrderInputSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .min(4, "يرجى إدخال رقم طلب صحيح.")
    .max(64, "رقم الطلب غير صحيح."),
  email: z.string().trim().toLowerCase().email("يرجى إدخال بريد إلكتروني صحيح."),
});

export interface TrackedOrderItem {
  readonly id: string;
  readonly product_name_ar_snapshot: string;
  readonly variant_label_ar_snapshot: string | null;
  readonly quantity: number;
  readonly unit_price_sar: number;
}

export interface TrackedOrderResult {
  readonly order_number: string;
  readonly status: string;
  readonly total_in_currency: number;
  readonly currency_code: string;
  readonly created_at: string | null;
  readonly items: readonly TrackedOrderItem[];
}

export interface TrackOrderResponse {
  readonly ok: boolean;
  readonly error?: string;
  readonly order?: TrackedOrderResult;
}

function getServiceRoleClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error("Missing server Supabase credentials.");
  }

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function trackOrderAction(input: {
  readonly orderNumber: string;
  readonly email: string;
}): Promise<TrackOrderResponse> {
  const parsed = TrackOrderInputSchema.safeParse(input);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      error: firstIssue?.message ?? "يرجى التحقق من البيانات المُدخلة.",
    };
  }

  try {
    const supabase = getServiceRoleClient();
    const { orderNumber, email } = parsed.data;

    const { data: orderData, error: orderError } = await supabase
      .from("orders")
      .select(
        "id, order_number, customer_email, status, total_in_currency, total_sar, currency_code, created_at",
      )
      .ilike("order_number", orderNumber)
      .limit(1)
      .maybeSingle();

    if (orderError) {
      console.error("[track-order] orders query failed:", orderError.message);
      return {
        ok: false,
        error: "حدث خطأ أثناء البحث عن الطلب. يرجى المحاولة لاحقاً.",
      };
    }

    if (!orderData) {
      return {
        ok: false,
        error: "لم نتمكن من العثور على طلب مطابق لرقم الطلب والبريد الإلكتروني.",
      };
    }

    const storedEmail =
      typeof orderData.customer_email === "string"
        ? orderData.customer_email.trim().toLowerCase()
        : "";

    if (storedEmail !== email) {
      return {
        ok: false,
        error: "لم نتمكن من العثور على طلب مطابق لرقم الطلب والبريد الإلكتروني.",
      };
    }

    const { data: itemsData, error: itemsError } = await supabase
      .from("order_items")
      .select(
        "id, product_name_ar_snapshot, variant_label_ar_snapshot, quantity, unit_price_sar",
      )
      .eq("order_id", orderData.id);

    if (itemsError) {
      console.error("[track-order] order_items query failed:", itemsError.message);
    }

    const items: TrackedOrderItem[] = (itemsData ?? []).map((item) => ({
      id: String(item.id),
      product_name_ar_snapshot: String(item.product_name_ar_snapshot ?? "منتج"),
      variant_label_ar_snapshot:
        typeof item.variant_label_ar_snapshot === "string"
          ? item.variant_label_ar_snapshot
          : null,
      quantity: Number(item.quantity ?? 1),
      unit_price_sar: Number(item.unit_price_sar ?? 0),
    }));

    return {
      ok: true,
      order: {
        order_number: String(orderData.order_number ?? orderNumber),
        status: String(orderData.status ?? "pending"),
        total_in_currency: Number(
          orderData.total_in_currency ?? orderData.total_sar ?? 0,
        ),
        currency_code: String(orderData.currency_code ?? "SAR"),
        created_at:
          typeof orderData.created_at === "string"
            ? orderData.created_at
            : null,
        items,
      },
    };
  } catch (err) {
    console.error("[track-order] unexpected error:", err);
    return {
      ok: false,
      error: "حدث خطأ أثناء البحث عن الطلب. يرجى المحاولة لاحقاً.",
    };
  }
}
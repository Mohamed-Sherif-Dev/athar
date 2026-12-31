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
  readonly product_name?: string | null;
  readonly variant_label?: string | null;
  readonly quantity?: number | null;
  readonly unit_price?: number | string | null;
}

export interface TrackedOrderResult {
  readonly order_number: string;
  readonly status: string;
  readonly payment_status: string | null;
  readonly total_amount: number | string | null;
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
        "id, order_number, customer_email, status, payment_status, total_amount, currency_code, created_at",
      )
      .ilike("order_number", orderNumber)
      .limit(1)
      .maybeSingle();

    if (orderError || !orderData) {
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

    const { data: itemsData } = await supabase
      .from("order_items")
      .select("id, product_name, variant_label, quantity, unit_price")
      .eq("order_id", orderData.id);

    return {
      ok: true,
      order: {
        order_number: String(orderData.order_number ?? orderNumber),
        status: String(orderData.status ?? "pending"),
        payment_status:
          typeof orderData.payment_status === "string"
            ? orderData.payment_status
            : null,
        total_amount: orderData.total_amount ?? null,
        currency_code: String(orderData.currency_code ?? "SAR"),
        created_at:
          typeof orderData.created_at === "string"
            ? orderData.created_at
            : null,
        items: (itemsData ?? []) as TrackedOrderItem[],
      },
    };
  } catch {
    return {
      ok: false,
      error: "حدث خطأ أثناء البحث عن الطلب. يرجى المحاولة لاحقاً.",
    };
  }
}
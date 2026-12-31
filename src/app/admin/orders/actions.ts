"use server";

import { createClient as createServiceClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/require-staff";
import { getPublicEnv, getServerEnv } from "@/lib/env";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "returned",
] as const;

const updateStatusSchema = z.object({
  orderId: z.string().uuid("معرّف الطلب غير صحيح."),
  status: z.enum(ORDER_STATUSES),
});

export type UpdateOrderStatusResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly error: string };

export async function updateOrderStatusAction(
  orderId: string,
  status: (typeof ORDER_STATUSES)[number],
): Promise<UpdateOrderStatusResult> {
  // Security: strictly reject anyone who is not an authorized staff member
  await requireStaff();

  const parsed = updateStatusSchema.safeParse({ orderId, status });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة.",
    };
  }

  try {
    const { NEXT_PUBLIC_SUPABASE_URL } = getPublicEnv();
    const { SUPABASE_SERVICE_ROLE_KEY } = getServerEnv();

    const adminDb = createServiceClient(
      NEXT_PUBLIC_SUPABASE_URL,
      SUPABASE_SERVICE_ROLE_KEY,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );

    const { error } = await adminDb
      .from("orders")
      .update({ status: parsed.data.status })
      .eq("id", parsed.data.orderId);

    if (error) {
      console.error("[admin/orders] status update failed:", error.message);
      return { ok: false, error: `تعذّر تحديث الحالة: ${error.message}` };
    }

    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    revalidatePath("/account");

    return { ok: true };
  } catch (err) {
    console.error("[admin/orders] unexpected error:", err);
    return { ok: false, error: "حدث خطأ غير متوقع أثناء تحديث الحالة." };
  }
}
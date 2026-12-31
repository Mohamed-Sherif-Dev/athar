import {
  CouponsManagerClient,
  type AdminCouponRow,
  type DiscountType,
} from "@/components/admin/CouponsManagerClient";
import { createClient } from "@/lib/supabase/server";

export default async function AdminCouponsPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("coupons")
    .select(
      "id, code, discount_type, discount_value, min_order_sar, usage_count, usage_limit, is_active",
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load coupons: ${error.message}`);
  }

  const coupons: readonly AdminCouponRow[] = (data ?? []).map((row) => ({
    id: String(row.id),
    code: String(row.code),
    discount_type: row.discount_type as DiscountType,
    discount_value: Number(row.discount_value),
    min_order_sar: Number(row.min_order_sar),
    usage_count: Number(row.usage_count),
    usage_limit: row.usage_limit === null ? null : Number(row.usage_limit),
    is_active: Boolean(row.is_active),
  }));

  return (
    <div className="space-y-8">
      <header className="border-b border-hairline pb-6">
        <p className="text-xs tracking-[0.18em] text-amber uppercase">
          العروض والتسويق
        </p>
        <h1 className="font-editorial-ar mt-1 text-3xl font-bold text-olive">
          الكوبونات ({coupons.length})
        </h1>
      </header>

      <CouponsManagerClient initialCoupons={coupons} />
    </div>
  );
}
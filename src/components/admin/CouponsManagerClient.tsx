"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/currencies";
import { createClient } from "@/lib/supabase/client";

export type DiscountType = "percentage" | "fixed_sar";

export interface AdminCouponRow {
  readonly id: string;
  readonly code: string;
  readonly discount_type: DiscountType;
  readonly discount_value: number;
  readonly min_order_sar: number;
  readonly usage_count: number;
  readonly usage_limit: number | null;
  readonly is_active: boolean;
}

interface CouponsManagerClientProps {
  readonly initialCoupons: readonly AdminCouponRow[];
}

export function CouponsManagerClient({
  initialCoupons,
}: CouponsManagerClientProps) {
  const router = useRouter();
  const [coupons, setCoupons] = useState<readonly AdminCouponRow[]>(initialCoupons);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>("percentage");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderSar, setMinOrderSar] = useState("300");
  const [usageLimit, setUsageLimit] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const normalizedCode = code.trim().toUpperCase();
    const numericValue = Number(discountValue);
    const numericMin = Number(minOrderSar);
    const parsedLimit = usageLimit.trim() ? Number(usageLimit) : null;

    if (!normalizedCode || normalizedCode.length < 3) {
      setErrorMessage("اكتب رمز كوبون مكوّن من 3 أحرف على الأقل.");
      return;
    }

    if (!Number.isFinite(numericValue) || numericValue <= 0) {
      setErrorMessage("قيمة الخصم يجب أن تكون أكبر من صفر.");
      return;
    }

    if (discountType === "percentage" && numericValue > 90) {
      setErrorMessage("نسبة الخصم لا يجب أن تتجاوز 90%.");
      return;
    }

    setIsSaving(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("coupons")
        .insert({
          code: normalizedCode,
          discount_type: discountType,
          discount_value: numericValue,
          min_order_sar: Number.isFinite(numericMin) && numericMin >= 0 ? numericMin : 0,
          usage_limit: parsedLimit && parsedLimit > 0 ? Math.floor(parsedLimit) : null,
          is_active: true,
        })
        .select(
          "id, code, discount_type, discount_value, min_order_sar, usage_count, usage_limit, is_active",
        )
        .single();

      if (error || !data) {
        setErrorMessage(`تعذّر إنشاء الكوبون: ${error?.message ?? "تأكد من عدم تكرار الكود."}`);
        return;
      }

      const created: AdminCouponRow = {
        id: String(data.id),
        code: String(data.code),
        discount_type: data.discount_type as DiscountType,
        discount_value: Number(data.discount_value),
        min_order_sar: Number(data.min_order_sar),
        usage_count: Number(data.usage_count),
        usage_limit: data.usage_limit === null ? null : Number(data.usage_limit),
        is_active: Boolean(data.is_active),
      };

      setCoupons((prev) => [created, ...prev]);
      setCode("");
      setUsageLimit("");
      router.refresh();
    } catch {
      setErrorMessage("حدث خطأ غير متوقع أثناء حفظ الكوبون.");
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleActive(coupon: AdminCouponRow) {
    setErrorMessage(null);
    const supabase = createClient();
    const { error } = await supabase
      .from("coupons")
      .update({ is_active: !coupon.is_active })
      .eq("id", coupon.id);

    if (error) {
      setErrorMessage(`تعذّر تحديث حالة الكوبون: ${error.message}`);
      return;
    }

    setCoupons((prev) =>
      prev.map((c) =>
        c.id === coupon.id ? { ...c, is_active: !c.is_active } : c,
      ),
    );
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {/* Create Coupon Form */}
      <form
        onSubmit={handleCreate}
        className="space-y-4 border border-hairline bg-linen p-6"
      >
        <h2 className="font-editorial-ar text-xl font-bold text-olive">
          إنشاء كوبون خصم جديد
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            dir="ltr"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="ATHAR15"
            aria-label="رمز الكوبون"
            className="border border-hairline bg-sand px-3 py-2.5 text-sm uppercase text-umber placeholder:text-taupe-light focus:border-olive focus:outline-none"
          />

          <select
            aria-label="نوع الخصم"
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as DiscountType)}
            className="border border-hairline bg-sand px-3 py-2.5 text-sm text-umber focus:border-olive focus:outline-none"
          >
            <option value="percentage">نسبة مئوية (%)</option>
            <option value="fixed_sar">مبلغ ثابت (SAR)</option>
          </select>

          <input
            type="number"
            dir="ltr"
            step="0.01"
            min="1"
            required
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            placeholder="قيمة الخصم"
            aria-label="قيمة الخصم"
            className="tabular-price border border-hairline bg-sand px-3 py-2.5 text-sm text-umber focus:border-olive focus:outline-none"
          />

          <input
            type="number"
            dir="ltr"
            step="1"
            min="0"
            value={minOrderSar}
            onChange={(e) => setMinOrderSar(e.target.value)}
            placeholder="حد أدنى SAR"
            aria-label="الحد الأدنى للطلب بالريال"
            className="tabular-price border border-hairline bg-sand px-3 py-2.5 text-sm text-umber focus:border-olive focus:outline-none"
          />

          <input
            type="number"
            dir="ltr"
            step="1"
            min="1"
            value={usageLimit}
            onChange={(e) => setUsageLimit(e.target.value)}
            placeholder="حد الاستخدام (اختياري)"
            aria-label="حد الاستخدام"
            className="tabular-price border border-hairline bg-sand px-3 py-2.5 text-sm text-umber placeholder:text-taupe-light focus:border-olive focus:outline-none"
          />
        </div>

        {errorMessage ? (
          <p
            role="alert"
            className="border border-clay/35 bg-clay/10 px-4 py-2 text-xs text-clay"
          >
            {errorMessage}
          </p>
        ) : null}

        <Button type="submit" variant="primary" isLoading={isSaving}>
          <span className="inline-flex items-center gap-2">
            <Plus className="h-4 w-4" aria-hidden="true" />
            إضافة الكوبون
          </span>
        </Button>
      </form>

      {/* Coupons Table */}
      {coupons.length === 0 ? (
        <div className="border border-hairline bg-linen p-12 text-center text-sm text-taupe">
          لا توجد كوبونات خصم بعد. أضف أول كوبون من النموذج أعلاه.
        </div>
      ) : (
        <div className="overflow-x-auto border border-hairline bg-linen">
          <table className="w-full min-w-[680px] text-right text-sm">
            <thead className="border-b border-hairline bg-travertine text-xs text-taupe">
              <tr>
                <th className="px-4 py-3 font-medium">الكود</th>
                <th className="px-4 py-3 font-medium">الخصم</th>
                <th className="px-4 py-3 font-medium">الحد الأدنى</th>
                <th className="px-4 py-3 font-medium">الاستخدام</th>
                <th className="px-4 py-3 font-medium">الحالة</th>
                <th className="px-4 py-3 font-medium">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {coupons.map((coupon) => (
                <tr key={coupon.id} className="hover:bg-sand/60">
                  <td
                    dir="ltr"
                    className="tabular-price px-4 py-3 text-right font-medium text-olive"
                  >
                    {coupon.code}
                  </td>
                  <td className="tabular-price px-4 py-3 text-xs font-medium text-amber">
                    {coupon.discount_type === "percentage"
                      ? `${coupon.discount_value}%`
                      : formatPrice(coupon.discount_value, "SAR", "ar")}
                  </td>
                  <td className="tabular-price px-4 py-3 text-xs text-taupe">
                    {formatPrice(coupon.min_order_sar, "SAR", "ar")}
                  </td>
                  <td className="tabular-price px-4 py-3 text-xs text-taupe">
                    {coupon.usage_count}
                    {coupon.usage_limit ? ` / ${coupon.usage_limit}` : " / ∞"}
                  </td>
                  <td className="px-4 py-3">
                    {coupon.is_active ? (
                      <Badge variant="sage">نشط</Badge>
                    ) : (
                      <Badge variant="neutral">موقوف</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleActive(coupon)}
                    >
                      {coupon.is_active ? "إيقاف" : "تفعيل"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
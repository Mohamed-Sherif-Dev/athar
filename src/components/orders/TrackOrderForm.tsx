"use client";

import { useState, type FormEvent } from "react";
import { PackageCheck, Search } from "lucide-react";
import {
  trackOrderAction,
  type TrackedOrderResult,
} from "@/app/track-order/actions";

const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "قيد المراجعة",
  confirmed: "مؤكّد",
  processing: "قيد التجهيز",
  shipped: "تم الشحن",
  delivered: "تم التوصيل",
  cancelled: "ملغي",
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: "بانتظار تأكيد الدفع",
  paid: "مدفوع",
  failed: "فشل الدفع",
  refunded: "مسترد",
};

function formatDate(isoDate: string | null): string {
  if (!isoDate) return "—";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function TrackOrderForm() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrderResult | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setOrder(null);

    try {
      const result = await trackOrderAction({ orderNumber, email });
      if (!result.ok || !result.order) {
        setError(result.error ?? "تعذّر العثور على الطلب.");
        return;
      }
      setOrder(result.order);
    } catch {
      setError("حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <label
            htmlFor="track-order-number"
            className="block text-xs font-medium text-umber"
          >
            رقم الطلب
          </label>
          <input
            id="track-order-number"
            type="text"
            dir="ltr"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="ATH-2026-0001"
            className="w-full border border-hairline bg-sand px-3.5 py-2.5 text-left font-mono text-sm text-umber placeholder:text-taupe-light focus:border-olive focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="track-order-email"
            className="block text-xs font-medium text-umber"
          >
            البريد الإلكتروني المستخدم في الطلب
          </label>
          <input
            id="track-order-email"
            type="email"
            dir="ltr"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full border border-hairline bg-sand px-3.5 py-2.5 text-left text-sm text-umber placeholder:text-taupe-light focus:border-olive focus:outline-none"
          />
        </div>

        {error ? (
          <div className="border border-clay/30 bg-clay/10 px-3.5 py-2.5 text-xs leading-relaxed text-clay">
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-olive bg-olive px-5 py-3 text-sm font-medium text-linen transition-colors hover:bg-olive/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Search className="h-4 w-4" strokeWidth={1.6} />
          {isLoading ? "جارٍ البحث..." : "تتبع الطلب"}
        </button>
      </form>

      {order ? (
        <section className="border border-hairline bg-sand p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
            <div className="flex items-center gap-2 text-olive">
              <PackageCheck className="h-5 w-5" strokeWidth={1.5} />
              <div>
                <p className="text-xs text-taupe">رقم الطلب</p>
                <p dir="ltr" className="font-mono text-sm font-semibold text-umber">
                  {order.order_number}
                </p>
              </div>
            </div>

            <span className="border border-olive/30 bg-travertine px-3 py-1 text-xs font-medium text-olive">
              {ORDER_STATUS_LABELS[order.status] ?? order.status}
            </span>
          </div>

          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-taupe">تاريخ الطلب</dt>
              <dd className="mt-0.5 text-umber">{formatDate(order.created_at)}</dd>
            </div>
            <div>
              <dt className="text-xs text-taupe">حالة الدفع</dt>
              <dd className="mt-0.5 text-umber">
                {order.payment_status
                  ? (PAYMENT_STATUS_LABELS[order.payment_status] ??
                    order.payment_status)
                  : "بانتظار تأكيد الدفع"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-taupe">الإجمالي</dt>
              <dd dir="ltr" className="mt-0.5 text-right font-semibold text-olive">
                {order.total_amount ?? "—"} {order.currency_code}
              </dd>
            </div>
          </dl>

          {order.items.length > 0 ? (
            <div className="mt-6 border-t border-hairline pt-4">
              <h3 className="mb-3 text-xs font-medium text-taupe">
                محتويات الطلب
              </h3>
              <ul className="divide-y divide-hairline">
                {order.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-2.5 text-sm"
                  >
                    <div>
                      <p className="text-umber">
                        {item.product_name || "منتج"}
                      </p>
                      <p className="text-xs text-taupe">
                        {item.variant_label ? `${item.variant_label} · ` : ""}
                        الكمية: {item.quantity ?? 1}
                      </p>
                    </div>
                    <span dir="ltr" className="text-xs font-medium text-umber">
                      {item.unit_price ?? "—"} {order.currency_code}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
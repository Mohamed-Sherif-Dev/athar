import {
  OrderStatusSelect,
  type OrderStatus,
} from "@/components/admin/OrderStatusSelect";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { formatPrice, isCurrencyCode } from "@/lib/currencies";
import { createClient } from "@/lib/supabase/server";

interface OrderRow {
  readonly id: string;
  readonly order_number: string;
  readonly customer_email: string;
  readonly country_code: string;
  readonly currency_code: string;
  readonly total_in_currency: number | string;
  readonly status: OrderStatus;
  readonly created_at: string;
}

const STATUS_META: Readonly<
  Record<OrderStatus, { readonly label: string; readonly variant: BadgeVariant }>
> = {
  pending: { label: "قيد المراجعة", variant: "ochre" },
  confirmed: { label: "مؤكد", variant: "slate" },
  processing: { label: "قيد التجهيز", variant: "slate" },
  shipped: { label: "تم الشحن", variant: "amber" },
  out_for_delivery: { label: "خارج للتوصيل", variant: "amber" },
  delivered: { label: "تم التسليم", variant: "sage" },
  cancelled: { label: "ملغي", variant: "clay" },
  returned: { label: "مرتجع", variant: "clay" },
};

export default async function AdminOrdersPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, customer_email, country_code, currency_code, total_in_currency, status, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    throw new Error(`Failed to load orders: ${error.message}`);
  }

  const orders = (data ?? []) as readonly OrderRow[];

  return (
    <div className="space-y-8">
      <header className="border-b border-hairline pb-6">
        <p className="text-xs tracking-[0.18em] text-amber uppercase">
          المبيعات والتوصيل
        </p>
        <h1 className="font-editorial-ar mt-1 text-3xl font-bold text-olive">
          الطلبات ({orders.length})
        </h1>
      </header>

      {orders.length === 0 ? (
        <div className="border border-hairline bg-linen px-6 py-16 text-center">
          <p className="font-editorial-ar text-2xl text-olive">
            لا توجد طلبات مسجلة حتى الآن
          </p>
          <p className="mt-2 text-sm text-taupe">
            ستظهر هنا جميع الطلبات فور إتمام أول عملية شراء من المتجر.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-hairline bg-linen">
          <table className="w-full min-w-[820px] text-right text-sm">
            <thead className="border-b border-hairline bg-travertine text-xs text-taupe">
              <tr>
                <th className="px-4 py-3 font-medium">رقم الطلب</th>
                <th className="px-4 py-3 font-medium">العميل</th>
                <th className="px-4 py-3 font-medium">الدولة</th>
                <th className="px-4 py-3 font-medium">الإجمالي</th>
                <th className="px-4 py-3 font-medium">الحالة</th>
                <th className="px-4 py-3 font-medium">تحديث الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {orders.map((order) => {
                const meta = STATUS_META[order.status];
                const currency = isCurrencyCode(order.currency_code)
                  ? order.currency_code
                  : "SAR";
                return (
                  <tr key={order.id} className="hover:bg-sand/60">
                    <td
                      dir="ltr"
                      className="tabular-price px-4 py-3 text-right font-medium text-olive"
                    >
                      {order.order_number}
                    </td>
                    <td dir="ltr" className="px-4 py-3 text-right text-xs text-taupe">
                      {order.customer_email}
                    </td>
                    <td className="px-4 py-3 text-xs text-umber">
                      {order.country_code}
                    </td>
                    <td className="tabular-price px-4 py-3 text-xs font-medium text-olive">
                      {formatPrice(Number(order.total_in_currency), currency, "ar")}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={meta.variant}>{meta.label}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusSelect
                        orderId={order.id}
                        currentStatus={order.status}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
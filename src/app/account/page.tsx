import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MapPin, Package, ShieldCheck, User } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SignOutButton } from "@/components/auth/SignOutButton";

export const metadata: Metadata = {
  title: "حسابي | أثَـر — ATHAR",
  description: "إدارة حسابك، طلباتك، وعناوينك المحفوظة في أثَـر.",
};

interface ProfileRow {
  readonly full_name?: string | null;
  readonly phone?: string | null;
}

interface OrderRow {
  readonly id: string;
  readonly order_number?: string | null;
  readonly status?: string | null;
  readonly total_amount?: number | string | null;
  readonly currency_code?: string | null;
  readonly created_at?: string | null;
}

interface AddressRow {
  readonly id: string;
  readonly label?: string | null;
  readonly recipient_name?: string | null;
  readonly city?: string | null;
  readonly country_code?: string | null;
  readonly address_line_1?: string | null;
}

const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "قيد المراجعة",
  confirmed: "مؤكّد",
  processing: "قيد التجهيز",
  shipped: "تم الشحن",
  delivered: "تم التوصيل",
  cancelled: "ملغي",
};

function formatDate(isoDate?: string | null): string {
  if (!isoDate) return "—";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login?next=/account");
  }

  const [profileRes, ordersRes, addressesRes, rolesRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, phone")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("orders")
      .select("id, order_number, status, total_amount, currency_code, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("addresses")
      .select("id, label, recipient_name, city, country_code, address_line_1")
      .eq("user_id", user.id)
      .limit(6),
    supabase.from("user_roles").select("role").eq("user_id", user.id).limit(1),
  ]);

  const profile = (profileRes.data ?? null) as ProfileRow | null;
  const orders = (ordersRes.data ?? []) as OrderRow[];
  const addresses = (addressesRes.data ?? []) as AddressRow[];
  const isStaff = Array.isArray(rolesRes.data) && rolesRes.data.length > 0;

  const displayName =
    profile?.full_name?.trim() ||
    (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "") ||
    "عميل أثَـر";

  return (
    <main className="mx-auto max-w-5xl px-5 py-12 md:py-16">
      <div className="flex flex-col justify-between gap-5 border-b border-hairline pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium tracking-wider text-taupe">
            حساب العميل
          </p>
          <h1 className="font-editorial-ar mt-1.5 text-3xl font-bold text-olive">
            أهلاً، {displayName}
          </h1>
          <p dir="ltr" className="mt-1 text-left text-sm text-taupe sm:text-right">
            {user.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isStaff ? (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 border border-olive bg-olive px-4 py-2 text-xs font-medium text-linen transition-colors hover:bg-olive/90"
            >
              <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.6} />
              لوحة الإدارة
            </Link>
          ) : null}
          <Link
            href="/track-order"
            className="inline-flex items-center gap-2 border border-hairline-dark bg-linen px-4 py-2 text-xs font-medium text-umber transition-colors hover:border-olive"
          >
            تتبع طلب
          </Link>
          <SignOutButton />
        </div>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <section className="border border-hairline bg-linen p-6 lg:col-span-1">
          <div className="mb-4 flex items-center gap-2 text-olive">
            <User className="h-4 w-4" strokeWidth={1.6} />
            <h2 className="font-editorial-ar text-lg font-bold">
              البيانات الشخصية
            </h2>
          </div>

          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-xs text-taupe">الاسم</dt>
              <dd className="mt-0.5 font-medium text-umber">{displayName}</dd>
            </div>
            <div>
              <dt className="text-xs text-taupe">البريد الإلكتروني</dt>
              <dd dir="ltr" className="mt-0.5 text-right font-medium text-umber">
                {user.email ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-taupe">رقم الجوال</dt>
              <dd dir="ltr" className="mt-0.5 text-right font-medium text-umber">
                {profile?.phone || "غير مضاف"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-taupe">حالة التحقق</dt>
              <dd className="mt-1">
                {user.email_confirmed_at ? (
                  <span className="inline-block border border-sage/30 bg-sage/10 px-2.5 py-0.5 text-xs text-sage">
                    بريد موثّق
                  </span>
                ) : (
                  <Link
                    href={`/auth/verify-email?email=${encodeURIComponent(user.email ?? "")}`}
                    className="inline-block border border-ochre/40 bg-ochre/10 px-2.5 py-0.5 text-xs text-ochre underline underline-offset-4"
                  >
                    بانتظار التفعيل
                  </Link>
                )}
              </dd>
            </div>
          </dl>
        </section>

        <section className="border border-hairline bg-linen p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-olive">
              <Package className="h-4 w-4" strokeWidth={1.6} />
              <h2 className="font-editorial-ar text-lg font-bold">طلباتي</h2>
            </div>
            <Link
              href="/products"
              className="text-xs text-taupe underline underline-offset-4 hover:text-amber"
            >
              تصفح العطور
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="border border-dashed border-hairline-dark bg-sand/60 px-5 py-10 text-center">
              <p className="text-sm text-taupe">لا توجد طلبات مسجلة في حسابك بعد.</p>
              <Link
                href="/products"
                className="mt-4 inline-block border border-olive bg-olive px-5 py-2.5 text-xs font-medium text-linen transition-colors hover:bg-olive/90"
              >
                اكتشف المجموعة
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-hairline">
              {orders.map((order) => {
                const statusKey = order.status ?? "pending";
                const statusLabel = ORDER_STATUS_LABELS[statusKey] ?? statusKey;
                return (
                  <div
                    key={order.id}
                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p dir="ltr" className="text-right font-mono text-sm font-medium text-umber">
                        {order.order_number || order.id.slice(0, 8)}
                      </p>
                      <p className="mt-0.5 text-xs text-taupe">
                        {formatDate(order.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="border border-hairline bg-travertine px-2.5 py-1 text-xs text-umber">
                        {statusLabel}
                      </span>
                      <span dir="ltr" className="text-sm font-medium text-olive">
                        {order.total_amount ?? "—"} {order.currency_code ?? "SAR"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="mt-6 border border-hairline bg-linen p-6">
        <div className="mb-4 flex items-center gap-2 text-olive">
          <MapPin className="h-4 w-4" strokeWidth={1.6} />
          <h2 className="font-editorial-ar text-lg font-bold">العناوين المحفوظة</h2>
        </div>

        {addresses.length === 0 ? (
          <p className="text-sm text-taupe">
            لا توجد عناوين محفوظة حالياً. سيتم إضافة عناوينك عند إتمام طلبك القادم.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {addresses.map((address) => (
              <div
                key={address.id}
                className="border border-hairline bg-sand p-4 text-sm"
              >
                <p className="font-medium text-olive">
                  {address.label || address.recipient_name || "عنوان"}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-taupe">
                  {[address.address_line_1, address.city, address.country_code]
                    .filter(Boolean)
                    .join("، ") || "—"}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
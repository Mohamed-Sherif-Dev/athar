"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { createServerOrder } from "@/app/checkout/actions";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import {
  GCC_MARKETS,
  formatPrice,
  isCurrencyCode,
  type CountryCode,
} from "@/lib/currencies";

interface ConfirmationState {
  readonly orderNumber: string;
  readonly totalInCurrency: number;
  readonly currencyCode: string;
}

export default function CheckoutPage() {
  const { items, subtotalSar, isHydrated, clearCart } = useCart();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+966");
  const [countryCode, setCountryCode] = useState<CountryCode>("SA");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [streetLine, setStreetLine] = useState("");
  const [couponCode, setCouponCode] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<ConfirmationState | null>(
    null,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const result = await createServerOrder({
        fullName,
        email,
        phone,
        countryCode,
        city,
        district: district || undefined,
        streetLine,
        couponCode: couponCode || undefined,
        items: items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      });

      if (!result.ok) {
        setErrorMessage(result.error);
        return;
      }

      clearCart();
      setConfirmation({
        orderNumber: result.orderNumber,
        totalInCurrency: result.totalInCurrency,
        currencyCode: result.currencyCode,
      });
    } catch {
      setErrorMessage("حدث خطأ أثناء إرسال الطلب. حاول مرة أخرى.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (confirmation) {
    const currency = isCurrencyCode(confirmation.currencyCode)
      ? confirmation.currencyCode
      : "SAR";

    return (
      <main className="mx-auto max-w-2xl px-5 py-20 text-center md:px-10">
        <div className="border border-hairline bg-linen p-10">
          <CheckCircle2
            className="mx-auto h-12 w-12 text-sage"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <h1 className="font-editorial-ar mt-5 text-3xl font-bold text-olive">
            تم تسجيل طلبك بنجاح
          </h1>
          <p className="mt-3 text-sm text-taupe">
            رقم الطلب الخاص بك:
          </p>
          <p
            dir="ltr"
            className="tabular-price mt-1 text-xl font-medium text-amber"
          >
            {confirmation.orderNumber}
          </p>
          <p className="mt-5 text-sm text-umber">
            الإجمالي النهائي المحسوب على السيرفر:{" "}
            <strong className="tabular-price text-olive">
              {formatPrice(confirmation.totalInCurrency, currency, "ar")}
            </strong>
          </p>
          <p className="mt-4 border border-hairline bg-travertine p-3 text-xs text-taupe">
            حالة الطلب الحالية: <strong>pending</strong> (لم يتم تفعيل بوابة دفع
            إلكترونية حية بعد — يتم تأكيد الدفع عند ربط مزود الدفع).
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/products">
              <Button variant="primary">متابعة التسوق</Button>
            </Link>
            <Link href="/admin/orders">
              <Button variant="outline">عرض في لوحة الإدارة</Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!isHydrated) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-16 md:px-10">
        <p className="text-sm text-taupe">جاري تجهيز صفحة إتمام الطلب...</p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-20 text-center md:px-10">
        <h1 className="font-editorial-ar text-3xl font-bold text-olive">
          لا توجد منتجات لإتمام الطلب
        </h1>
        <div className="mt-6">
          <Link href="/products">
            <Button variant="primary">استكشف العطور</Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-12 md:px-10 md:py-16">
      <header className="mb-10 border-b border-hairline pb-6">
        <p className="text-xs tracking-[0.18em] text-amber uppercase">
          إتمام الشراء
        </p>
        <h1 className="font-editorial-ar mt-2 text-3xl font-bold text-olive">
          بيانات التوصيل ومراجعة الطلب
        </h1>
      </header>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-10 lg:grid-cols-12"
      >
        {/* Customer & Shipping Form */}
        <section className="space-y-5 border border-hairline bg-linen p-6 md:p-8 lg:col-span-7">
          <h2 className="font-editorial-ar text-xl font-bold text-olive">
            بيانات العميل والعنوان
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="full-name" className="mb-1.5 block text-xs text-taupe">
                الاسم الكامل
              </label>
              <input
                id="full-name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber focus:border-olive focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs text-taupe">
                البريد الإلكتروني
              </label>
              <input
                id="email"
                type="email"
                dir="ltr"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber focus:border-olive focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="country" className="mb-1.5 block text-xs text-taupe">
                الدولة
              </label>
              <select
                id="country"
                value={countryCode}
                onChange={(e) => {
                  const nextCode = e.target.value as CountryCode;
                  setCountryCode(nextCode);
                  const market = GCC_MARKETS.find((m) => m.countryCode === nextCode);
                  if (market && (!phone || phone.startsWith("+"))) {
                    setPhone(market.callingCode);
                  }
                }}
                className="w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber"
              >
                {GCC_MARKETS.map((m) => (
                  <option key={m.countryCode} value={m.countryCode}>
                    {m.nameAr} ({m.currency})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="phone" className="mb-1.5 block text-xs text-taupe">
                رقم الهاتف الدولي
              </label>
              <input
                id="phone"
                type="tel"
                dir="ltr"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+966501234567"
                className="tabular-price w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber focus:border-olive focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="city" className="mb-1.5 block text-xs text-taupe">
                المدينة
              </label>
              <input
                id="city"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber focus:border-olive focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="district" className="mb-1.5 block text-xs text-taupe">
                الحي / المنطقة (اختياري)
              </label>
              <input
                id="district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber focus:border-olive focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="street" className="mb-1.5 block text-xs text-taupe">
              العنوان التفصيلي
            </label>
            <input
              id="street"
              required
              value={streetLine}
              onChange={(e) => setStreetLine(e.target.value)}
              className="w-full border border-hairline bg-sand px-3 py-2.5 text-sm text-umber focus:border-olive focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="coupon" className="mb-1.5 block text-xs text-taupe">
              كود الخصم (اختياري)
            </label>
            <input
              id="coupon"
              dir="ltr"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="ATHAR15"
              className="w-full border border-hairline bg-sand px-3 py-2.5 text-sm uppercase text-umber placeholder:text-taupe-light focus:border-olive focus:outline-none"
            />
          </div>
        </section>

        {/* Order Summary */}
        <aside className="lg:col-span-5">
          <div className="space-y-5 border border-hairline bg-linen p-6 md:p-8">
            <h2 className="font-editorial-ar text-xl font-bold text-olive">
              مراجعة المنتجات ({items.length})
            </h2>

            <ul className="divide-y divide-hairline border-y border-hairline">
              {items.map((item) => (
                <li
                  key={item.variantId}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-olive">
                      {item.productNameAr} × {item.quantity}
                    </p>
                    <p className="text-xs text-taupe">{item.variantLabelAr}</p>
                  </div>
                  <span className="tabular-price text-xs font-medium text-umber">
                    {formatPrice(item.unitPriceSar * item.quantity, "SAR", "ar")}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-taupe">المجموع الفرعي التقديري</span>
                <span className="tabular-price font-medium text-olive">
                  {formatPrice(subtotalSar, "SAR", "ar")}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-taupe-light">
                سيتم حساب الشحن والضريبة وأي كوبون خصم بدقة على السيرفر وتحويل
                الإجمالي لعملة دولتك عند تأكيد الطلب.
              </p>
            </div>

            {errorMessage ? (
              <p
                role="alert"
                className="border border-clay/35 bg-clay/10 px-4 py-2.5 text-xs text-clay"
              >
                {errorMessage}
              </p>
            ) : null}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isSubmitting}
            >
              تأكيد الطلب
            </Button>
          </div>
        </aside>
      </form>
    </main>
  );
}
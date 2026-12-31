"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/currencies";

export default function BagPage() {
  const { items, subtotalSar, totalItems, isHydrated, updateQuantity, removeItem } =
    useCart();

  if (!isHydrated) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-16 md:px-10">
        <p className="text-sm text-taupe">جاري تحميل حقيبة التسوق...</p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-24 text-center md:px-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center border border-hairline bg-linen text-olive">
          <ShoppingBag className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
        </div>
        <h1 className="font-editorial-ar mt-6 text-3xl font-bold text-olive">
          حقيبة التسوق فارغة
        </h1>
        <p className="mt-3 text-sm text-taupe">
          استكشف عطورنا المنتقاة أو جرّب مكتشف العطور لاختيار توقيعك القادم.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/products">
            <Button variant="primary" size="lg">
              استكشف العطور
            </Button>
          </Link>
          <Link href="/fragrance-finder">
            <Button variant="outline" size="lg">
              مكتشف العطور
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-12 md:px-10 md:py-16">
      <header className="mb-10 border-b border-hairline pb-6">
        <p className="text-xs tracking-[0.18em] text-amber uppercase">
          مراجعة الاختيارات
        </p>
        <h1 className="font-editorial-ar mt-2 text-3xl font-bold text-olive md:text-4xl">
          حقيبة التسوق ({totalItems})
        </h1>
      </header>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Items */}
        <section className="divide-y divide-hairline border border-hairline bg-linen lg:col-span-8">
          {items.map((item) => (
            <article
              key={item.variantId}
              className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <Link
                  href={`/products/${item.productSlug}`}
                  className="relative h-24 w-20 shrink-0 overflow-hidden border border-hairline bg-travertine"
                >
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={item.productNameAr}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center font-editorial-en text-[9px] tracking-[0.2em] text-taupe uppercase">
                      ATHAR
                    </span>
                  )}
                </Link>

                <div>
                  <p className="text-[11px] text-taupe">{item.brandNameAr}</p>
                  <Link
                    href={`/products/${item.productSlug}`}
                    className="font-editorial-ar text-lg font-bold text-olive hover:text-amber"
                  >
                    {item.productNameAr}
                  </Link>
                  <p className="mt-0.5 text-xs text-taupe">
                    {item.variantLabelAr}
                  </p>
                  <p className="tabular-price mt-1.5 text-sm font-medium text-olive">
                    {formatPrice(item.unitPriceSar, "SAR", "ar")}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <div className="flex items-center border border-hairline bg-sand">
                  <button
                    type="button"
                    aria-label="تقليل الكمية"
                    onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-umber hover:bg-travertine"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span
                    dir="ltr"
                    className="tabular-price min-w-8 text-center text-xs font-medium text-umber"
                  >
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="زيادة الكمية"
                    onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-umber hover:bg-travertine"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <span className="tabular-price text-sm font-medium text-olive">
                    {formatPrice(item.unitPriceSar * item.quantity, "SAR", "ar")}
                  </span>
                  <button
                    type="button"
                    aria-label={`حذف ${item.productNameAr}`}
                    onClick={() => removeItem(item.variantId)}
                    className="cursor-pointer text-taupe-light transition-colors hover:text-clay"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* Summary */}
        <aside className="lg:col-span-4">
          <div className="space-y-5 border border-hairline bg-linen p-6 lg:sticky lg:top-28">
            <h2 className="font-editorial-ar text-xl font-bold text-olive">
              ملخص الطلب
            </h2>

            <dl className="space-y-3 border-y border-hairline py-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-taupe">المجموع الفرعي التقديري</dt>
                <dd className="tabular-price font-medium text-olive">
                  {formatPrice(subtotalSar, "SAR", "ar")}
                </dd>
              </div>
              <div className="flex items-center justify-between text-xs text-taupe">
                <dt>الشحن والضريبة والكوبون</dt>
                <dd>تُحسب بأمان عند إتمام الطلب</dd>
              </div>
            </dl>

            <Link href="/checkout" className="block">
              <Button variant="primary" size="lg" fullWidth>
                <span className="inline-flex items-center gap-2">
                  المتابعة لإتمام الطلب
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </span>
              </Button>
            </Link>

            <p className="text-[11px] leading-relaxed text-taupe-light">
              ملاحظة أمان: لا نعتمد أي أسعار أو إجماليات قادمة من المتصفح — يعاد
              حساب الطلب والتحقق من المخزون والكوبونات على السيرفر فقط.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
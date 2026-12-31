import Link from "next/link";
import { ArrowLeft, ImagePlus, Package } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getActiveProducts, getCatalogSummaryStats } from "@/lib/queries/catalog";
import { createClient } from "@/lib/supabase/server";

export default async function AdminOverviewPage() {
  const supabase = await createClient();

  const [stats, products, ordersRes] = await Promise.all([
    getCatalogSummaryStats(),
    getActiveProducts(60),
    supabase.from("orders").select("id", { count: "exact", head: true }),
  ]);

  const ordersCount = ordersRes.count ?? 0;
  const missingImages = products.filter((p) => !p.primary_image_url);

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-6">
        <div>
          <p className="text-xs tracking-[0.18em] text-amber uppercase">
            نظرة عامة
          </p>
          <h1 className="font-editorial-ar mt-1 text-3xl font-bold text-olive">
            لوحة تحكم أثَـر
          </h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/admin/images">
            <Button variant="primary">
              <span className="inline-flex items-center gap-2">
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                رفع صور العطور
              </span>
            </Button>
          </Link>
          <Link href="/admin/products">
            <Button variant="outline">
              <span className="inline-flex items-center gap-2">
                <Package className="h-4 w-4" aria-hidden="true" />
                إدارة المنتجات
              </span>
            </Button>
          </Link>
        </div>
      </header>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="border border-hairline bg-linen p-5">
          <p className="text-xs text-taupe">المنتجات النشطة</p>
          <p className="tabular-price font-editorial-en mt-2 text-3xl text-olive">
            {stats.productsCount}
          </p>
        </div>
        <div className="border border-hairline bg-linen p-5">
          <p className="text-xs text-taupe">العلامات التجارية</p>
          <p className="tabular-price font-editorial-en mt-2 text-3xl text-olive">
            {stats.brandsCount}
          </p>
        </div>
        <div className="border border-hairline bg-linen p-5">
          <p className="text-xs text-taupe">الأحجام (Variants)</p>
          <p className="tabular-price font-editorial-en mt-2 text-3xl text-olive">
            {stats.variantsCount}
          </p>
        </div>
        <div className="border border-hairline bg-linen p-5">
          <p className="text-xs text-taupe">الطلبات</p>
          <p className="tabular-price font-editorial-en mt-2 text-3xl text-olive">
            {ordersCount}
          </p>
        </div>
        <div className="border border-hairline bg-linen p-5">
          <p className="text-xs text-taupe">مخزون منخفض (≤ 5)</p>
          <p className="tabular-price font-editorial-en mt-2 text-3xl text-ochre">
            {stats.lowStockCount}
          </p>
        </div>
      </section>

      {/* Missing Images Action Queue */}
      <section className="border border-hairline bg-linen p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <h2 className="font-editorial-ar text-xl font-bold text-olive">
              عطور بدون صورة مرفوعة ({missingImages.length})
            </h2>
            <p className="mt-1 text-xs text-taupe">
              ارفع صورًا حقيقية لكل عطر من جهازك ليظهر مباشرة في المتجر بدل
              الشكل الافتراضي.
            </p>
          </div>
          <Link
            href="/admin/images"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-amber hover:text-amber-hover"
          >
            فتح مدير الصور
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {missingImages.length === 0 ? (
          <div className="py-8 text-center">
            <Badge variant="sage">جميع العطور تملك صورًا حقيقية</Badge>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-hairline">
            {missingImages.slice(0, 8).map((product) => (
              <div
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <span className="font-medium text-olive">
                    {product.name_ar}
                  </span>
                  <span className="mr-2 text-xs text-taupe">
                    — {product.brand?.name_ar ?? "أثَـر"} ({product.concentration})
                  </span>
                </div>
                <Link
                  href={`/admin/images?product=${product.id}`}
                  className="text-xs font-medium text-amber hover:text-amber-hover"
                >
                  رفع صورة
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
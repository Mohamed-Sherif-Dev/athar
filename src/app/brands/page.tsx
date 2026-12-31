import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { getActiveBrands, getActiveProducts } from "@/lib/queries/catalog";

export const metadata: Metadata = {
  title: "دور العطور",
  description:
    "استكشف العلامات التجارية العالمية وبيوت النيش النادرة المختارة بعناية في أثَـر.",
};

export default async function BrandsDirectoryPage() {
  const [brands, products] = await Promise.all([
    getActiveBrands(),
    getActiveProducts(60),
  ]);

  const countsByBrand = new Map<string, number>();
  products.forEach((product) => {
    if (product.brand) {
      countsByBrand.set(
        product.brand.id,
        (countsByBrand.get(product.brand.id) ?? 0) + 1,
      );
    }
  });

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-16">
      <header className="mb-12 border-b border-hairline pb-8">
        <p className="text-xs tracking-[0.18em] text-amber uppercase">
          العلامات المختارة
        </p>
        <h1 className="font-editorial-ar mt-2 text-3xl font-bold text-olive md:text-5xl">
          دور العطور
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-taupe">
          ننتقي دور العطور بناءً على جودة الخامات، أصالة التكوين، وهويتها
          الفنية. *(البيانات الحالية موسومة بوضوح كـ Demo Data للتطوير).*
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {brands.map((brand) => {
          const count = countsByBrand.get(brand.id) ?? 0;
          return (
            <Link
              key={brand.id}
              href={`/brands/${brand.slug}`}
              className="group flex flex-col justify-between border border-hairline bg-linen p-7 transition-colors hover:border-hairline-dark"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  {brand.is_niche ? (
                    <Badge variant="amber">Niche House</Badge>
                  ) : (
                    <Badge variant="neutral">Atelier</Badge>
                  )}
                  <span className="tabular-price text-xs text-taupe-light">
                    {brand.founded_year ?? "—"}
                  </span>
                </div>

                <h2 className="font-editorial-ar mt-6 text-2xl font-bold text-olive transition-colors group-hover:text-amber">
                  {brand.name_ar}
                </h2>
                <p
                  dir="ltr"
                  className="font-editorial-en mt-0.5 text-base tracking-wider text-taupe"
                >
                  {brand.name_en}
                </p>

                <p className="mt-4 text-xs leading-7 text-taupe">
                  {brand.short_bio_ar}
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-hairline pt-4 text-xs">
                <span className="text-taupe">
                  {brand.origin_country_ar} · {count} عطور
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-amber">
                  استعراض الدار
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
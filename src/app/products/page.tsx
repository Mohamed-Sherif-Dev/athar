import type { Metadata } from "next";
import { ProductCatalogClient } from "@/components/catalog/ProductCatalogClient";
import { getActiveBrands, getActiveProducts } from "@/lib/queries/catalog";

export const metadata: Metadata = {
  title: "جميع العطور",
  description:
    "تصفح وابحث داخل مجموعة أثَـر المنتقاة من العطور العالمية وعطور النيش النادرة.",
};

export default async function ProductsPage() {
  const [products, brands] = await Promise.all([
    getActiveProducts(60),
    getActiveBrands(),
  ]);

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-16">
      <header className="mb-10 border-b border-hairline pb-8">
        <p className="text-xs tracking-[0.18em] text-amber uppercase">
          الكتالوج الكامل
        </p>
        <h1 className="font-editorial-ar mt-2 text-3xl font-bold text-olive md:text-5xl">
          جميع العطور
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-taupe">
          استكشف عطورنا حسب العلامة التجارية، العائلة العطرية، التركيز، أو
          الطابع — من العود الشرقي المعتّق إلى الحمضيات المنعشة.
        </p>
      </header>

      <ProductCatalogClient products={products} brands={brands} />
    </main>
  );
}
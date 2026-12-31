"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Button } from "@/components/ui/Button";
import type {
  BrandRecord,
  FragranceConcentration,
  FragranceOriginStyle,
  ProductCardRecord,
  ProductGender,
} from "@/types/catalog";

interface ProductCatalogClientProps {
  readonly products: readonly ProductCardRecord[];
  readonly brands: readonly BrandRecord[];
}

type SortKey = "featured" | "rating" | "price_asc" | "price_desc";

function getBasePrice(product: ProductCardRecord): number {
  const variant =
    product.variants.find((v) => v.is_default) ?? product.variants[0];
  return variant?.price_sar ?? 0;
}

export function ProductCatalogClient({
  products,
  brands,
}: ProductCatalogClientProps) {
  const [query, setQuery] = useState("");
  const [brandSlug, setBrandSlug] = useState("all");
  const [familySlug, setFamilySlug] = useState("all");
  const [gender, setGender] = useState<"all" | ProductGender>("all");
  const [concentration, setConcentration] = useState<
    "all" | FragranceConcentration
  >("all");
  const [style, setStyle] = useState<"all" | FragranceOriginStyle>("all");
  const [sortBy, setSortBy] = useState<SortKey>("featured");

  const families = useMemo(() => {
    const map = new Map<string, string>();
    products.forEach((p) => {
      if (p.family) {
        map.set(p.family.slug, p.family.name_ar);
      }
    });
    return Array.from(map.entries());
  }, [products]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    const list = products.filter((p) => {
      if (brandSlug !== "all" && p.brand?.slug !== brandSlug) return false;
      if (familySlug !== "all" && p.family?.slug !== familySlug) return false;
      if (gender !== "all" && p.gender !== gender) return false;
      if (concentration !== "all" && p.concentration !== concentration) {
        return false;
      }
      if (style !== "all" && p.origin_style !== style) return false;

      if (normalized.length > 0) {
        const haystack = [
          p.name_ar,
          p.name_en,
          p.short_description_ar,
          p.brand?.name_ar ?? "",
          p.brand?.name_en ?? "",
          p.family?.name_ar ?? "",
        ]
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(normalized)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.rating_avg - a.rating_avg;
        case "price_asc":
          return getBasePrice(a) - getBasePrice(b);
        case "price_desc":
          return getBasePrice(b) - getBasePrice(a);
        case "featured":
        default:
          return Number(b.is_featured) - Number(a.is_featured);
      }
    });
  }, [products, query, brandSlug, familySlug, gender, concentration, style, sortBy]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    brandSlug !== "all" ||
    familySlug !== "all" ||
    gender !== "all" ||
    concentration !== "all" ||
    style !== "all";

  function resetFilters() {
    setQuery("");
    setBrandSlug("all");
    setFamilySlug("all");
    setGender("all");
    setConcentration("all");
    setStyle("all");
    setSortBy("featured");
  }

  return (
    <div className="space-y-8">
      {/* Filter Toolbar */}
      <div className="space-y-4 border border-hairline bg-linen p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <label className="relative block md:col-span-5">
            <span className="sr-only">ابحث عن عطر أو علامة تجارية</span>
            <Search
              className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-taupe"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث بالاسم أو الدار أو العائلة العطرية..."
              className="w-full border border-hairline bg-sand py-2.5 pr-10 pl-4 text-sm text-umber placeholder:text-taupe-light focus:border-olive focus:outline-none"
            />
          </label>

          <select
            aria-label="تصفية حسب العلامة التجارية"
            value={brandSlug}
            onChange={(e) => setBrandSlug(e.target.value)}
            className="border border-hairline bg-sand px-3 py-2.5 text-sm text-umber focus:border-olive focus:outline-none md:col-span-3"
          >
            <option value="all">كل العلامات ({brands.length})</option>
            {brands.map((b) => (
              <option key={b.id} value={b.slug}>
                {b.name_ar}
              </option>
            ))}
          </select>

          <select
            aria-label="تصفية حسب العائلة العطرية"
            value={familySlug}
            onChange={(e) => setFamilySlug(e.target.value)}
            className="border border-hairline bg-sand px-3 py-2.5 text-sm text-umber focus:border-olive focus:outline-none md:col-span-2"
          >
            <option value="all">كل العائلات</option>
            {families.map(([slug, label]) => (
              <option key={slug} value={slug}>
                {label}
              </option>
            ))}
          </select>

          <select
            aria-label="ترتيب النتائج"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="border border-hairline bg-sand px-3 py-2.5 text-sm text-umber focus:border-olive focus:outline-none md:col-span-2"
          >
            <option value="featured">المختارات أولًا</option>
            <option value="rating">الأعلى تقييمًا</option>
            <option value="price_asc">السعر: من الأقل</option>
            <option value="price_desc">السعر: من الأعلى</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="الجنس"
              value={gender}
              onChange={(e) => setGender(e.target.value as "all" | ProductGender)}
              className="border border-hairline bg-sand px-3 py-1.5 text-xs text-umber"
            >
              <option value="all">الكل (الجنس)</option>
              <option value="men">رجالي</option>
              <option value="women">نسائي</option>
              <option value="unisex">للجنسين</option>
            </select>

            <select
              aria-label="التركيز"
              value={concentration}
              onChange={(e) =>
                setConcentration(
                  e.target.value as "all" | FragranceConcentration,
                )
              }
              className="border border-hairline bg-sand px-3 py-1.5 text-xs text-umber"
            >
              <option value="all">الكل (التركيز)</option>
              <option value="EDT">EDT</option>
              <option value="EDP">EDP</option>
              <option value="Parfum">Parfum</option>
              <option value="Extrait">Extrait</option>
            </select>

            <select
              aria-label="الطابع العطري"
              value={style}
              onChange={(e) =>
                setStyle(e.target.value as "all" | FragranceOriginStyle)
              }
              className="border border-hairline bg-sand px-3 py-1.5 text-xs text-umber"
            >
              <option value="all">الكل (الطابع)</option>
              <option value="oriental">شرقي</option>
              <option value="western">غربي</option>
              <option value="fusion">مزيج شرقي غربي</option>
            </select>
          </div>

          <div className="flex items-center gap-4">
            <span className="tabular-price text-xs text-taupe">
              {filtered.length} من {products.length} عطر
            </span>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-amber hover:text-amber-hover"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                إعادة ضبط
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="border border-hairline bg-linen px-6 py-16 text-center">
          <p className="font-editorial-ar text-2xl text-olive">
            لا توجد عطور مطابقة لخيارات البحث الحالية
          </p>
          <p className="mt-2 text-sm text-taupe">
            جرّب تخفيف الفلاتر أو البحث بكلمة أخرى.
          </p>
          <div className="mt-6">
            <Button variant="outline" onClick={resetFilters}>
              عرض جميع العطور
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
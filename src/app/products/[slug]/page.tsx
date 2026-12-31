import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FragrancePyramid } from "@/components/catalog/FragrancePyramid";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ProductPurchasePanel } from "@/components/catalog/ProductPurchasePanel";
import { Badge } from "@/components/ui/Badge";
import { getActiveProducts } from "@/lib/queries/catalog";
import { getProductBySlug } from "@/lib/queries/product-detail";
import { createClient } from "@/lib/supabase/server";
import type { ProductImageRecord } from "@/types/catalog";

interface ProductPageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

const GENDER_LABEL_AR = {
  men: "رجالي",
  women: "نسائي",
  unisex: "للجنسين",
} as const;

const STYLE_LABEL_AR = {
  oriental: "طابع شرقي",
  western: "طابع غربي",
  fusion: "مزيج شرقي غربي",
} as const;

function ScoreMeter({
  label,
  value,
}: {
  readonly label: string;
  readonly value: number;
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs text-taupe">
        <span>{label}</span>
        <span dir="ltr" className="tabular-price">
          {value} / 5
        </span>
      </div>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((step) => (
          <span
            key={step}
            className={`h-1.5 flex-1 ${
              step <= value ? "bg-olive" : "bg-hairline"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  const [product, allProducts] = await Promise.all([
    getProductBySlug(slug),
    getActiveProducts(18),
  ]);

  if (!product) {
    notFound();
  }

  const { data: imagesData } = await supabase
    .from("product_images")
    .select(
      "id, product_id, url, alt_ar, alt_en, image_type, sort_order, is_primary",
    )
    .eq("product_id", product.id)
    .order("is_primary", { ascending: false })
    .order("sort_order", { ascending: true });

  const images = (imagesData ?? []) as readonly ProductImageRecord[];
  const primaryImage = images[0] ?? null;
  const galleryImages = images.slice(1);

  const accentHex = product.family?.accent_hex ?? "#9E6240";
  const related = allProducts
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.brand?.id === product.brand?.id ||
          p.family?.id === product.family?.id),
    )
    .slice(0, 3);

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 md:px-10 md:py-14">
      {/* Breadcrumb */}
      <nav
        aria-label="مسار التنقل"
        className="mb-8 flex flex-wrap items-center gap-2 text-xs text-taupe"
      >
        <Link href="/" className="hover:text-amber">
          الرئيسية
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-amber">
          العطور
        </Link>
        {product.brand ? (
          <>
            <span>/</span>
            <Link
              href={`/brands/${product.brand.slug}`}
              className="hover:text-amber"
            >
              {product.brand.name_ar}
            </Link>
          </>
        ) : null}
        <span>/</span>
        <span className="text-umber">{product.name_ar}</span>
      </nav>

      {/* Main Split Layout */}
      <section className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Visual Gallery Column */}
        <div className="space-y-4 lg:col-span-7">
          {primaryImage ? (
            <div className="relative aspect-[4/5] overflow-hidden border border-hairline bg-travertine">
              <Image
                src={primaryImage.url}
                alt={primaryImage.alt_ar}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
            </div>
          ) : (
            <div
              className="flex aspect-[4/5] flex-col justify-between border border-hairline p-8 md:p-12"
              style={{
                background: `linear-gradient(155deg, ${accentHex}24 0%, #ECE5D8 58%, #F5F1EA 100%)`,
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="neutral">{product.concentration}</Badge>
                  {product.is_niche ? (
                    <Badge variant="amber">Niche</Badge>
                  ) : null}
                  {product.is_demo ? (
                    <Badge variant="slate">Demo Data</Badge>
                  ) : null}
                </div>
                {product.family ? (
                  <span className="text-xs text-taupe">
                    {product.family.name_ar}
                  </span>
                ) : null}
              </div>

              <div className="flex flex-1 items-center justify-center">
                <div className="flex flex-col items-center">
                  <div
                    className="h-9 w-12 rounded-t-[2px] border border-umber/25"
                    style={{ backgroundColor: accentHex }}
                  />
                  <div className="h-2.5 w-5 border-x border-umber/20 bg-sand/85" />
                  <div className="flex h-56 w-40 flex-col items-center justify-center border border-umber/20 bg-sand/70">
                    <span className="font-editorial-ar text-xl font-bold text-olive">
                      {product.brand?.name_ar ?? "أثَـر"}
                    </span>
                    <span
                      dir="ltr"
                      className="font-editorial-en mt-1 text-[10px] tracking-[0.26em] text-taupe uppercase"
                    >
                      {product.concentration}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-center text-xs text-taupe">
                {product.short_description_ar}
              </p>
            </div>
          )}

          {galleryImages.length > 0 ? (
            <div className="grid grid-cols-3 gap-4">
              {galleryImages.map((img) => (
                <div
                  key={img.id}
                  className="relative aspect-[4/5] overflow-hidden border border-hairline bg-travertine"
                >
                  <Image
                    src={img.url}
                    alt={img.alt_ar}
                    fill
                    sizes="(max-width: 1024px) 33vw, 18vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* Purchase Panel Column */}
        <div className="lg:col-span-5">
          <div className="space-y-6 lg:sticky lg:top-28">
            <div>
              {product.brand ? (
                <Link
                  href={`/brands/${product.brand.slug}`}
                  className="text-xs font-medium tracking-wider text-amber hover:text-amber-hover"
                >
                  {product.brand.name_ar} · {product.brand.origin_country_ar}
                </Link>
              ) : null}

              <h1 className="font-editorial-ar mt-2 text-3xl font-bold text-olive md:text-4xl">
                {product.name_ar}
              </h1>
              <p
                dir="ltr"
                className="font-editorial-en mt-1 text-lg text-taupe"
              >
                {product.name_en}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-taupe">
                <span>{GENDER_LABEL_AR[product.gender]}</span>
                <span>•</span>
                <span>{STYLE_LABEL_AR[product.origin_style]}</span>
                <span>•</span>
                <span dir="ltr" className="tabular-price">
                  ★ {product.rating_avg.toFixed(1)} ({product.rating_count})
                </span>
              </div>
            </div>

            <ProductPurchasePanel
              variants={product.variants}
              productSlug={product.slug}
              productNameAr={product.name_ar}
              brandNameAr={product.brand?.name_ar || ""}
              imageUrl={primaryImage?.url ?? null}
            />

            <p className="text-sm leading-8 text-umber/90">
              {product.description_ar}
            </p>

            {/* Character / Occasion / Season */}
            <dl className="grid grid-cols-1 gap-4 border-t border-hairline pt-6 sm:grid-cols-3">
              {product.character_ar ? (
                <div>
                  <dt className="text-[11px] text-taupe">شخصية العطر</dt>
                  <dd className="mt-1 text-sm font-medium text-olive">
                    {product.character_ar}
                  </dd>
                </div>
              ) : null}
              {product.occasion_ar ? (
                <div>
                  <dt className="text-[11px] text-taupe">المناسبة</dt>
                  <dd className="mt-1 text-sm font-medium text-olive">
                    {product.occasion_ar}
                  </dd>
                </div>
              ) : null}
              {product.season_ar ? (
                <div>
                  <dt className="text-[11px] text-taupe">الموسم</dt>
                  <dd className="mt-1 text-sm font-medium text-olive">
                    {product.season_ar}
                  </dd>
                </div>
              ) : null}
            </dl>

            {/* Intensity & Longevity */}
            {product.intensity !== null || product.longevity !== null ? (
              <div className="grid grid-cols-2 gap-6 border-t border-hairline pt-6">
                {product.intensity !== null ? (
                  <ScoreMeter
                    label="التركيز والفوحان"
                    value={product.intensity}
                  />
                ) : null}
                {product.longevity !== null ? (
                  <ScoreMeter
                    label="الثبات التقريبي"
                    value={product.longevity}
                  />
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Visual Fragrance Pyramid */}
      {product.notes.length > 0 ? (
        <section className="mt-20 border-t border-hairline pt-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs tracking-[0.18em] text-amber uppercase">
              التركيبة العطرية
            </p>
            <h2 className="font-editorial-ar mt-2 text-3xl font-bold text-olive">
              الهرم العطري
            </h2>
          </div>
          <div className="mt-10">
            <FragrancePyramid notes={product.notes} accentHex={accentHex} />
          </div>
        </section>
      ) : null}

      {/* Related Products */}
      {related.length > 0 ? (
        <section className="mt-20 border-t border-hairline pt-16">
          <h2 className="font-editorial-ar text-2xl font-bold text-olive">
            قد يروق لك أيضًا
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}

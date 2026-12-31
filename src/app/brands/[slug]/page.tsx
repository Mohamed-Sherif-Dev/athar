import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Badge } from "@/components/ui/Badge";
import { getActiveProducts } from "@/lib/queries/catalog";
import { createClient } from "@/lib/supabase/server";

interface BrandPageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

interface BrandDetail {
  readonly id: string;
  readonly slug: string;
  readonly name_ar: string;
  readonly name_en: string;
  readonly short_bio_ar: string | null;
  readonly story_ar: string | null;
  readonly origin_country_ar: string | null;
  readonly founded_year: number | null;
  readonly is_niche: boolean;
  readonly is_demo: boolean;
}

export default async function BrandDetailPage({ params }: BrandPageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("brands")
    .select(
      "id, slug, name_ar, name_en, short_bio_ar, story_ar, origin_country_ar, founded_year, is_niche, is_demo",
    )
    .eq("slug", slug)
    .is("deleted_at", null)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load brand "${slug}": ${error.message}`);
  }

  if (!data) {
    notFound();
  }

  const brand = data as BrandDetail;
  const allProducts = await getActiveProducts(60);
  const brandProducts = allProducts.filter((p) => p.brand?.id === brand.id);

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-16">
      <nav
        aria-label="مسار التنقل"
        className="mb-8 flex items-center gap-2 text-xs text-taupe"
      >
        <Link href="/" className="hover:text-amber">
          الرئيسية
        </Link>
        <span>/</span>
        <Link href="/brands" className="hover:text-amber">
          العلامات
        </Link>
        <span>/</span>
        <span className="text-umber">{brand.name_ar}</span>
      </nav>

      {/* Brand Editorial Header */}
      <header className="grid grid-cols-1 gap-8 border border-hairline bg-linen p-8 md:p-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap gap-2">
            {brand.is_niche ? (
              <Badge variant="amber">Niche House</Badge>
            ) : (
              <Badge variant="neutral">Atelier</Badge>
            )}
            {brand.is_demo ? <Badge variant="slate">Demo Brand</Badge> : null}
          </div>

          <h1 className="font-editorial-ar mt-5 text-4xl font-bold text-olive md:text-5xl">
            {brand.name_ar}
          </h1>
          <p
            dir="ltr"
            className="font-editorial-en mt-1 text-xl tracking-[0.16em] text-taupe"
          >
            {brand.name_en}
          </p>

          {brand.story_ar ? (
            <p className="mt-6 max-w-2xl text-sm leading-8 text-umber/90">
              {brand.story_ar}
            </p>
          ) : null}
        </div>

        <dl className="flex flex-col justify-center gap-5 border-t border-hairline pt-6 lg:col-span-5 lg:border-t-0 lg:border-r lg:pt-0 lg:pr-10">
          <div>
            <dt className="text-xs text-taupe">بلد المنشأ</dt>
            <dd className="mt-1 text-base font-medium text-olive">
              {brand.origin_country_ar ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-taupe">سنة التأسيس</dt>
            <dd className="tabular-price mt-1 text-base font-medium text-olive">
              {brand.founded_year ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-taupe">عدد العطور المتاحة</dt>
            <dd className="tabular-price mt-1 text-base font-medium text-olive">
              {brandProducts.length} عطور
            </dd>
          </div>
        </dl>
      </header>

      {/* Brand Products */}
      <section className="mt-14">
        <h2 className="font-editorial-ar text-2xl font-bold text-olive">
          إصدارات {brand.name_ar}
        </h2>
        {brandProducts.length === 0 ? (
          <p className="mt-6 border border-hairline bg-linen p-8 text-sm text-taupe">
            لا توجد عطور نشطة لهذه الدار حاليًا.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {brandProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
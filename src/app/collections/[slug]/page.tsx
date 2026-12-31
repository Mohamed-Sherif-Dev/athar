import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/catalog/ProductCard";
import { getActiveProducts } from "@/lib/queries/catalog";
import { createClient } from "@/lib/supabase/server";

interface CollectionPageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

interface CategoryDetail {
  readonly id: string;
  readonly slug: string;
  readonly name_ar: string;
  readonly name_en: string;
  readonly description_ar: string | null;
}

export default async function CollectionDetailPage({
  params,
}: CollectionPageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: categoryData, error: categoryError } = await supabase
    .from("product_categories")
    .select("id, slug, name_ar, name_en, description_ar")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (categoryError) {
    throw new Error(`Failed to load collection "${slug}": ${categoryError.message}`);
  }

  if (!categoryData) {
    notFound();
  }

  const category = categoryData as CategoryDetail;

  const [relationsRes, allProducts] = await Promise.all([
    supabase
      .from("product_category_relations")
      .select("product_id")
      .eq("category_id", category.id),
    getActiveProducts(60),
  ]);

  const linkedIds = new Set(
    (relationsRes.data ?? []).map((r) => String(r.product_id)),
  );

  const items = allProducts.filter(
    (p) => linkedIds.has(p.id) || p.family?.slug === category.slug,
  );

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
        <Link href="/collections" className="hover:text-amber">
          المجموعات
        </Link>
        <span>/</span>
        <span className="text-umber">{category.name_ar}</span>
      </nav>

      <header className="mb-12 border-b border-hairline pb-8">
        <p
          dir="ltr"
          className="font-editorial-en text-xs tracking-[0.2em] text-amber uppercase"
        >
          {category.name_en}
        </p>
        <h1 className="font-editorial-ar mt-2 text-3xl font-bold text-olive md:text-5xl">
          {category.name_ar}
        </h1>
        {category.description_ar ? (
          <p className="mt-3 max-w-xl text-sm leading-7 text-taupe">
            {category.description_ar}
          </p>
        ) : null}
        <p className="tabular-price mt-4 text-xs text-taupe-light">
          {items.length} عطرًا في هذه المجموعة
        </p>
      </header>

      {items.length === 0 ? (
        <div className="border border-hairline bg-linen p-12 text-center text-sm text-taupe">
          لا توجد عطور مصنفة ضمن هذه المجموعة حاليًا.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}
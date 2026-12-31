import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "المجموعات المختارة",
  description:
    "تصفح عطور أثَـر حسب المجموعات: الشرقية، النيش، الخشبية، المنعشة، ومجموعات الهدايا.",
};

interface CategoryRow {
  readonly id: string;
  readonly slug: string;
  readonly name_ar: string;
  readonly name_en: string;
  readonly description_ar: string | null;
  readonly is_featured: boolean;
}

export default async function CollectionsPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("product_categories")
    .select("id, slug, name_ar, name_en, description_ar, is_featured")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(`Failed to load collections: ${error.message}`);
  }

  const collections = (data ?? []) as readonly CategoryRow[];

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-16">
      <header className="mb-12 border-b border-hairline pb-8">
        <p className="text-xs tracking-[0.18em] text-amber uppercase">
          اختيارات تحريرية
        </p>
        <h1 className="font-editorial-ar mt-2 text-3xl font-bold text-olive md:text-5xl">
          المجموعات المختارة
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-7 text-taupe">
          ادخل عالم العطور عبر الحالة والمزاج والعائلة العطرية بدل القوائم
          المعقدة.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((collection, index) => (
          <Link
            key={collection.id}
            href={`/collections/${collection.slug}`}
            className="group flex flex-col justify-between border border-hairline bg-linen p-7 transition-colors hover:border-hairline-dark hover:bg-travertine/55"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  dir="ltr"
                  className="tabular-price font-editorial-en text-xs tracking-[0.2em] text-taupe-light"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                {collection.is_featured ? (
                  <Badge variant="amber">مختارة</Badge>
                ) : null}
              </div>

              <h2 className="font-editorial-ar mt-5 text-2xl font-bold text-olive transition-colors group-hover:text-amber">
                {collection.name_ar}
              </h2>
              <p
                dir="ltr"
                className="font-editorial-en mt-0.5 text-sm tracking-wider text-taupe"
              >
                {collection.name_en}
              </p>

              {collection.description_ar ? (
                <p className="mt-3 text-xs leading-7 text-taupe">
                  {collection.description_ar}
                </p>
              ) : null}
            </div>

            <span className="mt-7 inline-flex items-center gap-2 text-xs font-medium text-amber">
              استكشف المجموعة
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
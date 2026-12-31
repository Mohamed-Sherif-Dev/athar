import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "المجلة التحريرية",
  description:
    "مقالات وقصص حول ثقافة العود، التركيزات العطرية، وفن اكتشاف العطر في أثَـر.",
};

interface EditorialStoryRow {
  readonly id: string;
  readonly slug: string;
  readonly title_ar: string;
  readonly title_en: string;
  readonly excerpt_ar: string;
  readonly content_ar: string;
  readonly category_ar: string | null;
  readonly reading_time_minutes: number;
  readonly is_featured: boolean;
}

export default async function JournalPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("editorial_stories")
    .select(
      "id, slug, title_ar, title_en, excerpt_ar, content_ar, category_ar, reading_time_minutes, is_featured",
    )
    .eq("is_published", true)
    .order("is_featured", { ascending: false })
    .order("published_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load editorial stories: ${error.message}`);
  }

  const stories = (data ?? []) as readonly EditorialStoryRow[];

  return (
    <main className="mx-auto max-w-6xl px-5 py-12 md:px-10 md:py-16">
      <header className="mb-12 border-b border-hairline pb-8">
        <p className="text-xs tracking-[0.18em] text-amber uppercase">
          ثقافة العطر
        </p>
        <h1 className="font-editorial-ar mt-2 text-3xl font-bold text-olive md:text-5xl">
          المجلة التحريرية
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-7 text-taupe">
          أدلة هادئة وقراءات في عالم العطور العالمية والشرقية ونوتاتها.
        </p>
      </header>

      {stories.length === 0 ? (
        <div className="border border-hairline bg-linen p-12 text-center text-sm text-taupe">
          لا توجد مقالات منشورة حاليًا.
        </div>
      ) : (
        <div className="space-y-8">
          {stories.map((story) => (
            <article
              key={story.id}
              className="border border-hairline bg-linen p-7 md:p-10"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {story.category_ar ? (
                    <Badge variant="amber">{story.category_ar}</Badge>
                  ) : null}
                  {story.is_featured ? (
                    <Badge variant="sage">مختارة</Badge>
                  ) : null}
                </div>
                <span className="tabular-price text-xs text-taupe-light">
                  {story.reading_time_minutes} دقائق قراءة
                </span>
              </div>

              <h2 className="font-editorial-ar mt-5 text-2xl font-bold text-olive md:text-3xl">
                {story.title_ar}
              </h2>
              <p
                dir="ltr"
                className="font-editorial-en mt-1 text-base tracking-wide text-taupe"
              >
                {story.title_en}
              </p>

              <p className="mt-4 max-w-3xl text-sm leading-8 text-umber/90">
                {story.excerpt_ar}
              </p>

              <p className="mt-4 max-w-3xl border-t border-hairline pt-4 text-sm leading-8 text-taupe">
                {story.content_ar}
              </p>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
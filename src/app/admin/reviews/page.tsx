import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { createClient } from "@/lib/supabase/server";

type ReviewStatus = "pending" | "approved" | "rejected" | "flagged";

interface ReviewRow {
  readonly id: string;
  readonly rating: number;
  readonly title: string | null;
  readonly body: string | null;
  readonly is_verified_purchase: boolean;
  readonly status: ReviewStatus;
  readonly product: { readonly name_ar: string } | null;
}

const STATUS_META: Readonly<
  Record<ReviewStatus, { readonly label: string; readonly variant: BadgeVariant }>
> = {
  pending: { label: "بانتظار المراجعة", variant: "ochre" },
  approved: { label: "منشور", variant: "sage" },
  rejected: { label: "مرفوض", variant: "clay" },
  flagged: { label: "مُبلَّغ عنه", variant: "amber" },
};

export default async function AdminReviewsPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("reviews")
    .select(
      `
      id,
      rating,
      title,
      body,
      is_verified_purchase,
      status,
      product:products ( name_ar )
      `,
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    throw new Error(`Failed to load reviews: ${error.message}`);
  }

  const reviews = (data ?? []) as unknown as readonly ReviewRow[];

  return (
    <div className="space-y-8">
      <header className="border-b border-hairline pb-6">
        <p className="text-xs tracking-[0.18em] text-amber uppercase">
          تجربة العملاء
        </p>
        <h1 className="font-editorial-ar mt-1 text-3xl font-bold text-olive">
          المراجعات ({reviews.length})
        </h1>
      </header>

      {reviews.length === 0 ? (
        <div className="border border-hairline bg-linen px-6 py-16 text-center">
          <p className="font-editorial-ar text-2xl text-olive">
            لا توجد مراجعات مسجلة حتى الآن
          </p>
          <p className="mt-2 text-sm text-taupe">
            ستظهر مراجعات العملاء هنا للموافقة عليها قبل نشرها في صفحات العطور.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const meta = STATUS_META[review.status];
            return (
              <article
                key={review.id}
                className="border border-hairline bg-linen p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-olive">
                      {review.product?.name_ar ?? "—"}
                    </span>
                    <span dir="ltr" className="tabular-price text-xs text-amber">
                      ★ {review.rating}/5
                    </span>
                    {review.is_verified_purchase ? (
                      <Badge variant="sage">شراء موثّق</Badge>
                    ) : null}
                  </div>
                  <Badge variant={meta.variant}>{meta.label}</Badge>
                </div>

                {review.title ? (
                  <h2 className="mt-3 text-sm font-medium text-umber">
                    {review.title}
                  </h2>
                ) : null}
                {review.body ? (
                  <p className="mt-1 text-xs leading-relaxed text-taupe">
                    {review.body}
                  </p>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
import type { ProductNoteItem } from "@/lib/queries/product-detail";
import type { NotePosition } from "@/types/catalog";

interface FragrancePyramidProps {
  readonly notes: readonly ProductNoteItem[];
  readonly accentHex?: string;
}

interface TierMeta {
  readonly position: NotePosition;
  readonly labelAr: string;
  readonly labelEn: string;
  readonly widthClass: string;
  readonly subtitleAr: string;
}

const TIERS: readonly TierMeta[] = [
  {
    position: "top",
    labelAr: "النفحات العليا",
    labelEn: "Top Notes",
    widthClass: "max-w-md",
    subtitleAr: "الانطباع الأول فور الرش",
  },
  {
    position: "heart",
    labelAr: "قلب العطر",
    labelEn: "Heart Notes",
    widthClass: "max-w-xl",
    subtitleAr: "الشخصية الحقيقية للعطر",
  },
  {
    position: "base",
    labelAr: "قاعدة العطر",
    labelEn: "Base Notes",
    widthClass: "max-w-full",
    subtitleAr: "الأثر الدائم على البشرة",
  },
];

export function FragrancePyramid({
  notes,
  accentHex = "#9E6240",
}: FragrancePyramidProps) {
  if (notes.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {TIERS.map((tier) => {
        const tierNotes = notes
          .filter((item) => item.position === tier.position)
          .sort((a, b) => a.sort_order - b.sort_order);

        if (tierNotes.length === 0) {
          return null;
        }

        return (
          <div
            key={tier.position}
            className={`mx-auto w-full border border-hairline bg-linen p-5 md:p-6 ${tier.widthClass}`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline pb-3">
              <div>
                <h3 className="font-editorial-ar text-lg font-bold text-olive">
                  {tier.labelAr}
                </h3>
                <p className="text-[11px] text-taupe">{tier.subtitleAr}</p>
              </div>
              <span
                dir="ltr"
                className="font-editorial-en text-xs tracking-[0.18em] text-taupe uppercase"
              >
                {tier.labelEn}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              {tierNotes.map((entry) => (
                <span
                  key={`${tier.position}-${entry.note.id}`}
                  className="inline-flex items-center gap-2 border border-hairline bg-sand px-3.5 py-1.5 text-sm text-umber"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: accentHex }}
                    aria-hidden="true"
                  />
                  <span>{entry.note.name_ar}</span>
                  <span
                    dir="ltr"
                    className="font-editorial-en text-xs text-taupe"
                  >
                    {entry.note.name_en}
                  </span>
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import type {
  FragranceOriginStyle,
  ProductCardRecord,
  ProductGender,
} from "@/types/catalog";

interface FragranceFinderClientProps {
  readonly products: readonly ProductCardRecord[];
}

type IntensityPref = "soft" | "balanced" | "bold";
type BudgetPref = "any" | "under_650" | "mid" | "luxury";
type OccasionPref = "any" | "daily" | "evening" | "gift";

interface Answers {
  readonly gender: "any" | ProductGender;
  readonly families: readonly string[];
  readonly intensity: IntensityPref;
  readonly style: "any" | FragranceOriginStyle;
  readonly occasion: OccasionPref;
  readonly budget: BudgetPref;
}

interface ScoredMatch {
  readonly product: ProductCardRecord;
  readonly score: number;
  readonly maxScore: number;
  readonly reasons: readonly string[];
}

const INITIAL_ANSWERS: Answers = {
  gender: "any",
  families: [],
  intensity: "balanced",
  style: "any",
  occasion: "any",
  budget: "any",
};

const FAMILY_OPTIONS = [
  { slug: "oud", label: "العود" },
  { slug: "amber", label: "العنبر" },
  { slug: "woody", label: "الأخشاب" },
  { slug: "floral", label: "الأزهار" },
  { slug: "citrus", label: "الحمضيات" },
  { slug: "fresh", label: "المنعشة" },
  { slug: "gourmand", label: "الجورماند" },
  { slug: "aromatic", label: "العطرية" },
] as const;

const TOTAL_STEPS = 6;

function getDefaultPrice(product: ProductCardRecord): number {
  const variant =
    product.variants.find((v) => v.is_default) ?? product.variants[0];
  return variant?.price_sar ?? 0;
}

function scoreProduct(product: ProductCardRecord, answers: Answers): ScoredMatch {
  let score = 0;
  const maxScore = 100;
  const reasons: string[] = [];

  // 1. Gender (20 pts)
  if (answers.gender === "any" || product.gender === answers.gender) {
    score += 20;
    if (answers.gender !== "any") reasons.push("مطابق للفئة المختارة");
  } else if (product.gender === "unisex") {
    score += 14;
  }

  // 2. Fragrance Family (25 pts)
  if (answers.families.length === 0) {
    score += 20;
  } else if (product.family && answers.families.includes(product.family.slug)) {
    score += 25;
    reasons.push(`من عائلة ${product.family.name_ar}`);
  }

  // 3. Intensity / Concentration vibe (15 pts)
  if (answers.intensity === "soft") {
    if (product.concentration === "EDT" || product.concentration === "EDP") {
      score += 15;
      reasons.push("ثبات هادئ وناعم");
    }
  } else if (answers.intensity === "bold") {
    if (product.concentration === "Extrait" || product.concentration === "Parfum") {
      score += 15;
      reasons.push(`تركيز قوي (${product.concentration})`);
    }
  } else {
    if (product.concentration === "EDP" || product.concentration === "Parfum") {
      score += 15;
    } else {
      score += 9;
    }
  }

  // 4. Origin style (15 pts)
  if (answers.style === "any" || product.origin_style === answers.style) {
    score += 15;
    if (answers.style !== "any") reasons.push("يطابق الطابع المفضّل");
  } else if (product.origin_style === "fusion") {
    score += 10;
  }

  // 5. Occasion (10 pts)
  if (answers.occasion === "any") {
    score += 10;
  } else if (answers.occasion === "gift" && product.is_gift_set) {
    score += 10;
    reasons.push("مصمم للإهداء");
  } else if (
    answers.occasion === "evening" &&
    (product.concentration === "Extrait" ||
      product.concentration === "Parfum" ||
      product.origin_style === "oriental")
  ) {
    score += 10;
    reasons.push("مناسب للمساء");
  } else if (
    answers.occasion === "daily" &&
    (product.concentration === "EDT" || product.concentration === "EDP")
  ) {
    score += 10;
    reasons.push("ملائم للاستخدام اليومي");
  }

  // 6. Budget in SAR (15 pts)
  const price = getDefaultPrice(product);
  if (answers.budget === "any") {
    score += 15;
  } else if (answers.budget === "under_650" && price <= 650) {
    score += 15;
    reasons.push("ضمن ميزانيتك");
  } else if (answers.budget === "mid" && price > 600 && price <= 950) {
    score += 15;
    reasons.push("ضمن ميزانيتك");
  } else if (answers.budget === "luxury" && price >= 850) {
    score += 15;
    reasons.push("إصدار فاخر");
  }

  return { product, score, maxScore, reasons };
}

export function FragranceFinderClient({
  products,
}: FragranceFinderClientProps) {
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<Answers>(INITIAL_ANSWERS);
  const [showResults, setShowResults] = useState(false);

  const matches = useMemo(() => {
    return products
      .map((p) => scoreProduct(p, answers))
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }, [products, answers]);

  function toggleFamily(slug: string) {
    setAnswers((prev) => ({
      ...prev,
      families: prev.families.includes(slug)
        ? prev.families.filter((f) => f !== slug)
        : [...prev.families, slug],
    }));
  }

  function resetFinder() {
    setAnswers(INITIAL_ANSWERS);
    setStep(1);
    setShowResults(false);
  }

  if (showResults) {
    return (
      <div className="space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border border-hairline bg-linen p-6">
          <div>
            <span className="inline-flex items-center gap-2 text-xs text-amber">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              النتائج المبنية على ذائقتك
            </span>
            <h2 className="font-editorial-ar mt-2 text-2xl font-bold text-olive md:text-3xl">
              أقرب 6 عطور لإجاباتك
            </h2>
          </div>
          <Button variant="outline" onClick={resetFinder}>
            <span className="inline-flex items-center gap-2">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              إعادة الاختبار
            </span>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {matches.map((match) => (
            <div key={match.product.id} className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <Badge variant="amber">
                  نسبة التطابق {Math.round((match.score / match.maxScore) * 100)}%
                </Badge>
                {match.reasons[0] ? (
                  <span className="text-[11px] text-taupe">
                    {match.reasons[0]}
                  </span>
                ) : null}
              </div>
              <ProductCard product={match.product} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl border border-hairline bg-linen p-6 md:p-10">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs text-taupe">
          <span>
            السؤال {step} من {TOTAL_STEPS}
          </span>
          <span dir="ltr" className="tabular-price">
            {Math.round((step / TOTAL_STEPS) * 100)}%
          </span>
        </div>
        <div className="mt-2.5 h-1 w-full bg-hairline">
          <div
            className="h-full bg-olive transition-all duration-300"
            style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          />
        </div>
      </div>

      {/* Questions */}
      {step === 1 ? (
        <div className="space-y-6">
          <h2 className="font-editorial-ar text-2xl font-bold text-olive md:text-3xl">
            لمن تبحث عن العطر اليوم؟
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(
              [
                ["any", "لا يهم / مفتوح لجميع الخيارات"],
                ["men", "رجالي"],
                ["women", "نسائي"],
                ["unisex", "للجنسين (Unisex)"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setAnswers((p) => ({ ...p, gender: val }))}
                className={cn(
                  "cursor-pointer border p-4 text-right text-sm transition-colors",
                  answers.gender === val
                    ? "border-olive bg-olive text-sand"
                    : "border-hairline bg-sand text-umber hover:border-hairline-dark",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-6">
          <div>
            <h2 className="font-editorial-ar text-2xl font-bold text-olive md:text-3xl">
              ما العائلات العطرية التي تميل إليها؟
            </h2>
            <p className="mt-2 text-xs text-taupe">
              يمكنك اختيار أكثر من عائلة أو تخطي السؤال.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {FAMILY_OPTIONS.map((fam) => {
              const selected = answers.families.includes(fam.slug);
              return (
                <button
                  key={fam.slug}
                  type="button"
                  onClick={() => toggleFamily(fam.slug)}
                  className={cn(
                    "cursor-pointer border p-3.5 text-center text-sm transition-colors",
                    selected
                      ? "border-olive bg-olive text-sand"
                      : "border-hairline bg-sand text-umber hover:border-hairline-dark",
                  )}
                >
                  {fam.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-6">
          <h2 className="font-editorial-ar text-2xl font-bold text-olive md:text-3xl">
            كيف تفضّل حضور العطر وقوته؟
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {(
              [
                ["soft", "هادئ وقريب من البشرة"],
                ["balanced", "متوازن وواضح"],
                ["bold", "قوي وذو أثر لافت"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setAnswers((p) => ({ ...p, intensity: val }))}
                className={cn(
                  "cursor-pointer border p-4 text-center text-sm transition-colors",
                  answers.intensity === val
                    ? "border-olive bg-olive text-sand"
                    : "border-hairline bg-sand text-umber hover:border-hairline-dark",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="space-y-6">
          <h2 className="font-editorial-ar text-2xl font-bold text-olive md:text-3xl">
            أي طابع يعبّر عنك أكثر؟
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(
              [
                ["oriental", "شرقي دافئ (عود، عنبر، بخور)"],
                ["western", "غربي نقي (أخشاب، حمضيات، مسك)"],
                ["fusion", "مزيج معاصر بين الاثنين"],
                ["any", "متفتح على كل المدارس"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setAnswers((p) => ({ ...p, style: val }))}
                className={cn(
                  "cursor-pointer border p-4 text-right text-sm transition-colors",
                  answers.style === val
                    ? "border-olive bg-olive text-sand"
                    : "border-hairline bg-sand text-umber hover:border-hairline-dark",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {step === 5 ? (
        <div className="space-y-6">
          <h2 className="font-editorial-ar text-2xl font-bold text-olive md:text-3xl">
            ما المناسبة الأساسية للعطر؟
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(
              [
                ["daily", "الاستخدام اليومي والعمل"],
                ["evening", "المساء والمناسبات الخاصة"],
                ["gift", "إهداء فاخر لشخص عزيز"],
                ["any", "مناسب لكل الأوقات"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setAnswers((p) => ({ ...p, occasion: val }))}
                className={cn(
                  "cursor-pointer border p-4 text-right text-sm transition-colors",
                  answers.occasion === val
                    ? "border-olive bg-olive text-sand"
                    : "border-hairline bg-sand text-umber hover:border-hairline-dark",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {step === 6 ? (
        <div className="space-y-6">
          <h2 className="font-editorial-ar text-2xl font-bold text-olive md:text-3xl">
            ما الميزانية التقريبية بالريال السعودي؟
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(
              [
                ["under_650", "حتى 650 ر.س"],
                ["mid", "من 650 إلى 950 ر.س"],
                ["luxury", "أكثر من 950 ر.س (إصدارات نادرة)"],
                ["any", "بدون سقف محدد"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setAnswers((p) => ({ ...p, budget: val }))}
                className={cn(
                  "cursor-pointer border p-4 text-right text-sm transition-colors",
                  answers.budget === val
                    ? "border-olive bg-olive text-sand"
                    : "border-hairline bg-sand text-umber hover:border-hairline-dark",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Navigation Footer */}
      <div className="mt-10 flex items-center justify-between border-t border-hairline pt-6">
        <Button
          variant="ghost"
          disabled={step === 1}
          onClick={() => setStep((s) => Math.max(1, s - 1))}
        >
          <span className="inline-flex items-center gap-1.5">
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            السابق
          </span>
        </Button>

        {step < TOTAL_STEPS ? (
          <Button
            variant="primary"
            onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
          >
            <span className="inline-flex items-center gap-1.5">
              التالي
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </span>
          </Button>
        ) : (
          <Button variant="primary" onClick={() => setShowResults(true)}>
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              عرض الترشيحات
            </span>
          </Button>
        )}
      </div>
    </div>
  );
}
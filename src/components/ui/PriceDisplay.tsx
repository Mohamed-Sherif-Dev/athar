import {
  convertFromSar,
  formatPrice,
  type CurrencyCode,
  type Locale,
} from "@/lib/currencies";
import { cn } from "@/lib/cn";

export type PriceSize = "sm" | "md" | "lg";

export interface PriceDisplayProps {
  readonly amountInSar: number;
  readonly compareAtInSar?: number | null;
  readonly currency: CurrencyCode;
  readonly locale: Locale;
  readonly rateOverride?: number;
  readonly size?: PriceSize;
  readonly className?: string;
}

const SIZE_CLASSES: Readonly<Record<PriceSize, string>> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-xl md:text-2xl",
};

export function PriceDisplay({
  amountInSar,
  compareAtInSar = null,
  currency,
  locale,
  rateOverride,
  size = "md",
  className,
}: PriceDisplayProps) {
  const hasRealDiscount =
    compareAtInSar !== null && compareAtInSar > amountInSar;

  const currentAmount = convertFromSar(amountInSar, currency, rateOverride);
  const formattedCurrent = formatPrice(currentAmount, currency, locale);

  const formattedCompare = hasRealDiscount
    ? formatPrice(
        convertFromSar(compareAtInSar, currency, rateOverride),
        currency,
        locale,
      )
    : null;

  return (
    <div
      className={cn(
        "tabular-price inline-flex flex-wrap items-baseline gap-2.5",
        className,
      )}
    >
      <span
        className={cn(
          "font-medium",
          hasRealDiscount ? "text-amber" : "text-olive",
          SIZE_CLASSES[size],
        )}
      >
        {formattedCurrent}
      </span>

      {formattedCompare ? (
        <span
          className="text-xs text-taupe-light line-through"
          aria-label={
            locale === "ar"
              ? `السعر السابق ${formattedCompare}`
              : `Previous price ${formattedCompare}`
          }
        >
          {formattedCompare}
        </span>
      ) : null}
    </div>
  );
}
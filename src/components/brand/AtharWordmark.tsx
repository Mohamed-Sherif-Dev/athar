import { cn } from "@/lib/cn";

export type WordmarkVariant = "full" | "compact" | "monogram";
export type WordmarkTone = "dark" | "light";

interface AtharWordmarkProps {
  readonly variant?: WordmarkVariant;
  readonly tone?: WordmarkTone;
  readonly className?: string;
}

/**
 * Minimal architectural monogram inspired by a perfume drop framed inside an arch.
 */
function AtharMonogram({ className }: { readonly className?: string }) {
  return (
    <svg
      viewBox="0 0 36 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("h-9 w-7 shrink-0", className)}
    >
      {/* Architectural arch */}
      <path
        d="M5 40V18C5 10.82 10.82 5 18 5C25.18 5 31 10.82 31 18V40"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      {/* Delicate fragrance drop / bottle silhouette */}
      <path
        d="M18 14C18 14 23.5 21.1 23.5 25.5C23.5 28.54 21.04 31 18 31C14.96 31 12.5 28.54 12.5 25.5C12.5 21.1 18 14 18 14Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Subtle base hairline */}
      <line
        x1="5"
        y1="40"
        x2="31"
        y2="40"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AtharWordmark({
  variant = "full",
  tone = "dark",
  className,
}: AtharWordmarkProps) {
  const toneClass = tone === "light" ? "text-sand" : "text-olive";
  const subToneClass = tone === "light" ? "text-sand/75" : "text-taupe";

  if (variant === "monogram") {
    return (
      <span
        aria-label="أثَـر — ATHAR"
        className={cn("inline-flex items-center", toneClass, className)}
      >
        <AtharMonogram />
      </span>
    );
  }

  return (
    <span
      aria-label="أثَـر — ATHAR"
      className={cn("inline-flex items-center gap-3", toneClass, className)}
    >
      <AtharMonogram className={variant === "compact" ? "h-8 w-6" : "h-10 w-8"} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-editorial-ar font-bold",
            variant === "compact" ? "text-2xl" : "text-3xl",
          )}
        >
          أثَـر
        </span>
        <span
          dir="ltr"
          className={cn(
            "font-editorial-en mt-0.5 tracking-[0.26em] uppercase",
            subToneClass,
            variant === "compact" ? "text-[10px]" : "text-xs",
          )}
        >
          ATHAR
        </span>
      </span>
    </span>
  );
}
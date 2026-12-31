import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant =
  | "neutral"
  | "amber"
  | "sage"
  | "ochre"
  | "clay"
  | "slate";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  readonly variant?: BadgeVariant;
}

const BADGE_CLASSES: Readonly<Record<BadgeVariant, string>> = {
  neutral: "border-hairline bg-travertine text-umber",
  amber: "border-amber/35 bg-amber/10 text-amber",
  sage: "border-sage/35 bg-sage/10 text-sage",
  ochre: "border-ochre/35 bg-ochre/10 text-ochre",
  clay: "border-clay/35 bg-clay/10 text-clay",
  slate: "border-slate/35 bg-slate/10 text-slate",
};

export function Badge({
  variant = "neutral",
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center border px-2.5 py-1 text-[11px] font-medium tracking-wide",
        BADGE_CLASSES[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
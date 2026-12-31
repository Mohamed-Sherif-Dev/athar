import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "link";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly isLoading?: boolean;
  readonly fullWidth?: boolean;
}

const VARIANT_CLASSES: Readonly<Record<ButtonVariant, string>> = {
  primary:
    "bg-olive text-sand hover:bg-olive-hover disabled:bg-olive/50",
  secondary:
    "bg-teal text-sand hover:bg-teal/90 disabled:bg-teal/50",
  outline:
    "border border-olive text-olive bg-transparent hover:bg-olive hover:text-sand disabled:border-hairline disabled:text-taupe-light",
  ghost:
    "bg-transparent text-umber hover:bg-travertine disabled:text-taupe-light",
  link:
    "bg-transparent text-amber border-b border-amber rounded-none px-0 hover:text-amber-hover hover:border-amber-hover disabled:text-taupe-light disabled:border-hairline",
};

const SIZE_CLASSES: Readonly<Record<ButtonSize, string>> = {
  sm: "px-4 py-2 text-xs tracking-wide",
  md: "px-6 py-3 text-sm tracking-wide",
  lg: "px-8 py-3.5 text-sm tracking-wider",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      isLoading = false,
      fullWidth = false,
      disabled,
      className,
      children,
      type = "button",
      ...rest
    },
    ref,
  ) {
    const isDisabled = disabled ?? isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading}
        className={cn(
          "inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition-colors duration-200 disabled:cursor-not-allowed",
          VARIANT_CLASSES[variant],
          variant !== "link" && SIZE_CLASSES[size],
          variant === "link" && "pb-0.5 text-sm",
          fullWidth && "w-full",
          className,
        )}
        {...rest}
      >
        {isLoading ? (
          <Loader2
            className="h-4 w-4 animate-spin"
            aria-hidden="true"
          />
        ) : null}
        <span>{children}</span>
      </button>
    );
  },
);
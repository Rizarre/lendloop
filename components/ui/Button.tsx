import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost" | "inverse";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isPending?: boolean;
}

const BASE_CLASSES =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-[background-color,border-color,color,scale] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 aria-busy:cursor-progress";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-forest-700 text-white hover:bg-forest-800",
  secondary: "border border-line-strong bg-surface text-ink hover:border-ink-subtle hover:bg-canvas",
  danger: "border border-red-200 bg-surface text-red-700 hover:border-red-300 hover:bg-red-50",
  ghost: "text-ink-muted hover:bg-sunken hover:text-ink",
  // For the dark green band on the public page.
  inverse: "bg-white text-forest-900 hover:bg-forest-100",
};

/** Shared with ButtonLink so a link that acts as a call to action looks like a button. */
export function buttonClassName(variant: ButtonVariant, extra = ""): string {
  return `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${extra}`;
}

export function Button({
  variant = "primary",
  isPending = false,
  className = "",
  children,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || isPending}
      aria-busy={isPending}
      className={buttonClassName(variant, className)}
    >
      {children}
    </button>
  );
}

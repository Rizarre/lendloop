import type { ReactNode } from "react";

interface FormFieldProps {
  label: string;
  htmlFor: string;
  hint?: string;
  children: ReactNode;
}

export function FormField({ label, htmlFor, hint, children }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-ink-subtle">{hint}</p>}
    </div>
  );
}

const FIELD_CLASSES =
  "w-full border border-line-strong bg-surface text-sm text-ink transition-colors placeholder:text-ink-subtle hover:border-ink-subtle focus:border-forest-600 focus:outline-none focus:ring-4 focus:ring-forest-100";

export const INPUT_CLASSES = `${FIELD_CLASSES} rounded-full px-4 py-2`;

/** Several lines of text do not fit a pill, so the textarea takes the surface radius. */
export const TEXTAREA_CLASSES = `${FIELD_CLASSES} rounded-2xl px-4 py-3`;

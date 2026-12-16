"use client";

interface ToggleProps {
  checked: boolean;
  onChange: (nextChecked: boolean) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
  ariaLabel?: string;
  size?: "sm" | "md";
}

export function Toggle({
  checked,
  onChange,
  disabled = false,
  label,
  description,
  ariaLabel,
  size = "md",
}: ToggleProps) {
  const trackSize = size === "sm" ? "h-5 w-9" : "h-6 w-11";
  const thumbSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const thumbTranslate =
    size === "sm"
      ? checked
        ? "translate-x-4"
        : "translate-x-0.5"
      : checked
        ? "translate-x-5"
        : "translate-x-0.5";

  return (
    <div className="inline-flex items-center gap-2.5">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel ?? label ?? "Toggle"}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55 ${trackSize} ${
          checked ? "bg-brand-orange" : "bg-brand-ink/20"
        }`}
      >
        <span
          className={`inline-block rounded-full bg-white shadow-sm transition-transform ${thumbSize} ${thumbTranslate}`}
        />
      </button>

      {(label || description) && (
        <div className="min-w-0 text-left">
          {label && (
            <span className="block text-sm font-semibold text-brand-ink">
              {label}
            </span>
          )}
          {description && (
            <span className="block text-xs text-brand-ink-muted">
              {description}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

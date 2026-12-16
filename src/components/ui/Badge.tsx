import type { ReactNode } from "react";

type BadgeVariant = "available" | "sold" | "visual" | "het" | "neutral";

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  available: "bg-status-available-bg text-status-available-text",
  sold: "bg-status-sold-bg text-status-sold-text",
  visual: "bg-brand-gold text-brand-ink",
  het: "bg-brand-peach/50 text-brand-ink",
  neutral: "border border-brand-ink/15 bg-brand-surface text-brand-ink",
};

export function Badge({
  variant = "neutral",
  className = "",
  children,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold leading-5 ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

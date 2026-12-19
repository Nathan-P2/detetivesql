import React from "react";

interface NoirBadgeProps {
  children: React.ReactNode;
  variant?: "amber" | "crimson" | "emerald" | "muted";
  className?: string;
}

const VARIANT_STYLES: Record<NonNullable<NoirBadgeProps["variant"]>, string> = {
  amber: "border-noir-amber/50 bg-noir-amber/10 text-noir-amber",
  crimson: "border-noir-crimson/60 bg-noir-crimson/15 text-red-300",
  emerald: "border-noir-emerald/60 bg-noir-emerald/15 text-emerald-300",
  muted: "border-noir-border bg-noir-surface text-noir-muted",
};

export function NoirBadge({
  children,
  variant = "muted",
  className = "",
}: NoirBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider ${VARIANT_STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

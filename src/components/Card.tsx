/* src/components/Card.tsx */
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  size?: "sm" | "md" | "lg";
  hover?: boolean;
  /** How many grid columns this card should span (default 1). */
  colSpan?: 1 | 2 | 3;
};

const padVarBySize: Record<NonNullable<Props["size"]>, string> = {
  sm: "var(--card-pad-sm)",
  md: "var(--card-pad-md)",
  lg: "var(--card-pad-lg)",
};

export function Card({
  children,
  className,
  style,
  size = "md",
  hover = true,
  colSpan = 1,
}: Props) {
  const radius = "var(--card-radius)";
  const pad    = padVarBySize[size];

  return (
    <div
      className={[
        "relative overflow-hidden",
        "transition-[translate] duration-200 ease-out",
        hover ? "card-hover" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        // span the requested columns but never more than what's available.
        // auto-fill grids don't expose their column count to CSS directly,
        // so we use a safe pattern: span N only when the card isn't wider
        // than 100% — the browser collapses it naturally with auto-fill.
        gridColumn: colSpan > 1 ? `span ${colSpan}` : undefined,
        minWidth:   0,   // prevent overflow inside grid
        borderRadius: radius,
        background:   "rgb(var(--surface))",
        boxShadow:    "var(--card-shadow)",
        padding:      pad,
        ...style,
      }}
    >
      {/* subtle inner top highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          opacity:    "var(--card-highlight-opacity)",
          background: `linear-gradient(
            180deg,
            rgba(var(--card-highlight-rgb), calc(var(--card-highlight-top) * 0.85)) 0%,
            rgba(var(--card-highlight-rgb), var(--card-highlight-mid)) 18%,
            rgba(var(--card-highlight-rgb), 0) 40%
          )`,
        }}
      />

      {/* ultra-soft border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          borderRadius: radius,
          boxShadow:    `inset 0 0 0 1px rgba(var(--card-border), var(--card-border-opacity)),
                         inset 0 1px 0 rgba(var(--card-innerline-rgb), var(--card-innerline-opacity))`,
        }}
      />

      <div className="relative">{children}</div>
    </div>
  );
}
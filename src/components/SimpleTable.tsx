/* src/components/SimpleTable.tsx */
import type { ReactNode } from "react";

export type SimpleTableRow = {
  key: string | number;
  left: ReactNode;
  right: ReactNode;
  /** Numeric value used to draw the proportional bar (optional). */
  value?: number;
  dotColor?:
    | "primary"
    | "secondary"
    | "info"
    | "accent1"
    | "accent2"
    | "accent3"
    | "success"
    | "warning"
    | "danger";
};

type Props = {
  rows: SimpleTableRow[];
  className?: string;
  hover?: boolean;
  /** Show a proportional fill-bar behind each row (default true when any row has value). */
  showBars?: boolean;
};

const dotTokenByColor: Record<
  NonNullable<SimpleTableRow["dotColor"]>,
  string
> = {
  primary:   "var(--brand-primary)",
  secondary: "var(--brand-secondary)",
  info:      "var(--brand-info)",
  accent1:   "var(--brand-accent1)",
  accent2:   "var(--brand-accent2)",
  accent3:   "var(--brand-accent3)",
  success:   "var(--brand-success)",
  warning:   "var(--brand-warning)",
  danger:    "var(--brand-danger)",
};

export function SimpleTable({ rows, className, hover = true, showBars }: Props) {
  // Determine whether to render bars — auto-enable if any row has a numeric value
  const hasValues = rows.some((r) => typeof r.value === "number");
  const renderBars = showBars ?? hasValues;

  const maxValue = renderBars
    ? Math.max(...rows.map((r) => (typeof r.value === "number" ? r.value : 0)))
    : 0;

  return (
    <div className={["w-full", className ?? ""].filter(Boolean).join(" ")}>
      <ul className="m-0 list-none p-0">
        {rows.map((r, idx) => {
          const isLast  = idx === rows.length - 1;
          const colorToken = r.dotColor ? dotTokenByColor[r.dotColor] : "var(--table-dot)";
          const barPct  = renderBars && maxValue > 0 && typeof r.value === "number"
            ? (r.value / maxValue) * 100
            : 0;

          return (
            <li key={r.key} style={{ position: "relative" }}>
              {/* Proportional background bar — sits behind the row content */}
              {renderBars && barPct > 0 ? (
                <div
                  aria-hidden="true"
                  style={{
                    position:     "absolute",
                    inset:        "0 0 0 0",
                    width:        `${barPct}%`,
                    background:   `rgb(${colorToken} / 0.07)`,
                    borderRadius: "0 6px 6px 0",
                    pointerEvents: "none",
                    transition:   "width 0.4s cubic-bezier(0.4,0,0.2,1)",
                  }}
                />
              ) : null}

              <div
                className={[
                  "flex items-center justify-between",
                  hover ? "table-row-hover" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={{
                  position:     "relative", // sits above the bar
                  paddingTop:    "var(--table-row-py)",
                  paddingBottom: "var(--table-row-py)",
                  paddingLeft:   "var(--table-row-px)",
                  paddingRight:  "var(--table-row-px)",
                  borderRadius:  "8px",
                  transition:    "background 0.15s ease",
                }}
              >
                {/* Left: accent pip + label */}
                <div className="flex items-center" style={{ gap: "var(--table-row-gap)" }}>
                  {/* Accent pip — a small rounded bar instead of a plain circle */}
                  <span
                    aria-hidden="true"
                    style={{
                      width:        "4px",
                      height:       "22px",
                      borderRadius: "9999px",
                      background:   `rgb(${colorToken} / var(--table-dot-opacity))`,
                      flex:         "0 0 auto",
                    }}
                  />

                  <span
                    style={{
                      color:      "rgb(var(--table-text) / var(--table-text-opacity))",
                      fontSize:   "var(--text-base)",
                      lineHeight: "var(--lh-snug)",
                      fontWeight: "var(--fw-medium)",
                    }}
                  >
                    {r.left}
                  </span>
                </div>

                {/* Right: value */}
                <span
                  style={{
                    color:      "rgb(var(--table-value) / var(--table-value-opacity))",
                    fontSize:   "var(--text-base)",
                    lineHeight: "var(--lh-snug)",
                    fontWeight: "var(--fw-semibold)",
                    fontVariantNumeric: "tabular-nums",
                    letterSpacing: "-0.01em",
                  }}
                >
                  {r.right}
                </span>
              </div>

              {/* Separator — subtler, only between rows */}
              {!isLast && (
                <div
                  aria-hidden="true"
                  style={{
                    height:     "1px",
                    marginLeft: "calc(4px + var(--table-row-gap))", // indent to align under label
                    background: "rgb(var(--table-divider) / var(--table-divider-opacity))",
                  }}
                />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
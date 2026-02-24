/* src/components/DashboardGrid.tsx */
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
};

export function DashboardGrid({ children, className }: Props) {
  return (
    <div
      className={["w-full", className ?? ""].filter(Boolean).join(" ")}
      style={{
        display:             "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(min(300px, 100%), 1fr))",
        gridAutoFlow:        "dense",   // ← backfills gaps left by spanning cards
        gap:                 "clamp(16px, 3vw, 32px)",
        alignItems:          "start",
        width:               "100%",
      }}
    >
      {children}
    </div>
  );
}
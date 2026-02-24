/* src/components/Container.tsx */
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
};

export function Container({ children, className }: Props) {
  return (
    <div
      className={["mx-auto w-full px-6 py-8", className ?? ""]
        .filter(Boolean)
        .join(" ")}
      style={{ maxWidth: "var(--container-max)" }}
    >
      {children}
    </div>
  );
}
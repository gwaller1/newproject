/* src/app/(auth)/layout.tsx
 *
 * Route group layout for all auth pages (/login, /forgot-password, /reset-password).
 * No AppShell or MemberShell — completely standalone.
 */

import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
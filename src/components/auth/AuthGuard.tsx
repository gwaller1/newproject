"use client";

/* src/components/auth/AuthGuard.tsx
 *
 * Wrap any page/layout in <AuthGuard> to require authentication.
 * While the auth state is loading it renders nothing (avoids flash).
 * Once resolved, unauthenticated users are redirected to /login.
 *
 * When you replace the stub with a real provider, only this file
 * and AuthContext need to change — no other components are affected.
 */

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthContext";

type Props = {
  children:        ReactNode;
  /** If set, only this role can access the wrapped content */
  requiredRole?:   "admin" | "member";
};

export function AuthGuard({ children, requiredRole }: Props) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (requiredRole && user.role !== requiredRole) {
      // Wrong role — redirect to their correct home
      router.replace("/");
    }
  }, [user, isLoading, requiredRole, router]);

  // Blank screen while loading or redirecting
  if (isLoading || !user) return null;
  if (requiredRole && user.role !== requiredRole) return null;

  return <>{children}</>;
}
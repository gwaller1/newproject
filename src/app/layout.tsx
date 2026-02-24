/* src/app/layout.tsx */
import type { Metadata } from "next";
import { AuthProvider } from "@/components/auth/AuthContext";
import "./globals.css";

export const metadata: Metadata = {
  title:       "Club Manager",
  description: "Club management platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* AuthProvider wraps everything — all pages including /login can now
            call useAuth(). AuthGuard on protected pages handles redirects. */}
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
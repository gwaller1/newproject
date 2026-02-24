"use client";

/* src/components/member/MemberShell.tsx */
import { useState, type ReactNode } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { ProfileMenu } from "@/components/auth/ProfileMenu";

type NavItem = { id: string; label: string; icon: string };

const NAV: NavItem[] = [
  { id: "home",      label: "Home",      icon: "🏠" },
  { id: "events",    label: "Events",    icon: "📅" },
  { id: "payments",  label: "Payments",  icon: "💳" },
  { id: "documents", label: "Documents", icon: "📄" },
  { id: "about",     label: "About",     icon: "ℹ️"  },
];

type Props = {
  children:   ReactNode;
  activePage: string;
  onNavigate: (page: string) => void;
  /** Unread / outstanding payment count for the badge */
  paymentsBadge?: number;
  /** Navigate to the member profile page — passed to ProfileMenu avatar */
  onNavigateToProfile: () => void;
};

export function MemberShell({ children, activePage, onNavigate, paymentsBadge = 0, onNavigateToProfile }: Props) {
  const { setViewAs, isAdmin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div style={{
      minHeight: "100dvh", display: "flex", flexDirection: "column",
      background: "rgb(var(--bg))", fontFamily: "inherit",
    }}>
      {/* ── Header ── */}
      <header style={{
        position: "sticky", top: 0, zIndex: 40,
        background: "rgb(var(--surface) / 0.92)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgb(var(--divider) / var(--divider-opacity))",
      }}>
        <div style={{
          maxWidth: "960px", margin: "0 auto",
          padding: "0 clamp(16px, 4vw, 32px)",
          height: "60px",
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px",
        }}>
          {/* Wordmark */}
          <button onClick={() => onNavigate("home")} style={{
            background: "none", border: "none", cursor: "pointer",
            display: "flex", alignItems: "center", gap: "8px", padding: 0,
          }}>
            <div style={{
              width: "30px", height: "30px", borderRadius: "8px",
              background: "rgb(var(--brand-primary))",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "14px", fontWeight: "var(--fw-bold)", color: "white",
            }}>C</div>
            <span style={{
              fontSize: "var(--text-base)", fontWeight: "var(--fw-bold)",
              color: "rgb(var(--text))", letterSpacing: "-0.02em",
            }}>Raisu Lumous ry</span>
          </button>

          {/* Desktop nav */}
          <nav style={{ display: "flex", gap: "2px", alignItems: "center" }} className="hide-mobile">
            {NAV.map(({ id, label, icon }) => (
              <button key={id} onClick={() => onNavigate(id)} style={{
                display: "flex", alignItems: "center", gap: "6px",
                padding: "7px 14px", borderRadius: "8px", border: "none",
                background: activePage === id ? "rgb(var(--brand-primary) / 0.1)" : "transparent",
                color: activePage === id ? "rgb(var(--brand-primary))" : "rgb(var(--muted))",
                fontSize: "var(--text-sm)",
                fontWeight: activePage === id ? "var(--fw-semibold)" : "var(--fw-medium)",
                cursor: "pointer", fontFamily: "inherit",
                transition: "all 0.15s ease", position: "relative",
              }}>
                <span style={{ fontSize: "13px" }}>{icon}</span>
                {label}
                {/* Outstanding payments badge */}
                {id === "payments" && paymentsBadge > 0 && (
                  <span style={{
                    position: "absolute", top: "3px", right: "3px",
                    width: "16px", height: "16px", borderRadius: "50%",
                    background: "rgb(var(--brand-danger))", color: "white",
                    fontSize: "9px", fontWeight: "var(--fw-bold)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    {paymentsBadge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Right side */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {isAdmin && (
              <button onClick={() => setViewAs("admin")} style={{
                padding: "6px 12px", borderRadius: "8px", border: "none",
                background: "rgb(var(--brand-warning) / 0.12)",
                color: "rgb(var(--brand-warning))",
                fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
                cursor: "pointer", fontFamily: "inherit",
                display: "flex", alignItems: "center", gap: "5px",
              }}>
                ← Admin View
              </button>
            )}
            <ProfileMenu onNavigateToProfile={onNavigateToProfile} />

            {/* Mobile hamburger */}
            <button onClick={() => setMenuOpen((v) => !v)} className="show-mobile" style={{
              width: "34px", height: "34px", borderRadius: "8px",
              border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
              background: "transparent", cursor: "pointer",
              display: "none", alignItems: "center", justifyContent: "center",
              fontSize: "16px",
            }}>
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {menuOpen && (
          <div style={{
            borderTop: "1px solid rgb(var(--divider) / var(--divider-opacity))",
            padding: "8px 16px 16px",
            display: "flex", flexDirection: "column", gap: "4px",
          }}>
            {NAV.map(({ id, label, icon }) => (
              <button key={id} onClick={() => { onNavigate(id); setMenuOpen(false); }} style={{
                display: "flex", alignItems: "center", gap: "10px",
                padding: "10px 12px", borderRadius: "10px", border: "none",
                background: activePage === id ? "rgb(var(--brand-primary) / 0.08)" : "transparent",
                color: activePage === id ? "rgb(var(--brand-primary))" : "rgb(var(--text))",
                fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)",
                cursor: "pointer", fontFamily: "inherit", textAlign: "left",
                position: "relative",
              }}>
                <span>{icon}</span>
                {label}
                {id === "payments" && paymentsBadge > 0 && (
                  <span style={{
                    marginLeft: "auto",
                    padding: "1px 7px", borderRadius: "9999px",
                    background: "rgb(var(--brand-danger))", color: "white",
                    fontSize: "10px", fontWeight: "var(--fw-bold)",
                  }}>
                    {paymentsBadge}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Page content */}
      <main style={{
        flex: 1, maxWidth: "960px", width: "100%", margin: "0 auto",
        padding: "clamp(24px, 4vw, 48px) clamp(16px, 4vw, 32px)",
      }}>
        {children}
      </main>

      {/* Footer */}
      <footer style={{
        borderTop: "1px solid rgb(var(--divider) / var(--divider-opacity))",
        padding: "24px clamp(16px, 4vw, 32px)", textAlign: "center",
      }}>
        <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
          © {new Date().getFullYear()} Raisu Lumous ry · Perustettu 1983
        </p>
      </footer>

      <style>{`
        @media (max-width: 640px) {
          .hide-mobile { display: none !important; }
          .show-mobile { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
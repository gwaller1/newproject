"use client";

/* src/components/auth/ProfileMenu.tsx
 *
 * Avatar button that opens a dropdown with Change Password and Sign Out.
 * Used in both AppShell (admin) and MemberShell (member).
 */

import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { ChangePasswordModal } from "@/components/auth/ChangePasswordModal";

type Props = {
  /** When provided, shows a "My Profile" item in the dropdown (member shell only) */
  onNavigateToProfile?: () => void;
};

export function ProfileMenu({ onNavigateToProfile }: Props = {}) {
  const { user, logout } = useAuth();
  const [open,           setOpen]           = useState(false);
  const [changePassOpen, setChangePassOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!user) return null;

  return (
    <>
      <div ref={ref} style={{ position: "relative" }}>
        {/* Avatar button */}
        <button
          onClick={() => setOpen((v) => !v)}
          style={{
            width:          "34px",
            height:         "34px",
            borderRadius:   "9px",
            background:     "rgb(var(--brand-primary) / 0.12)",
            border:         "1.5px solid rgb(var(--brand-primary) / 0.2)",
            display:        "flex",
            alignItems:     "center",
            justifyContent: "center",
            fontSize:       "12px",
            fontWeight:     "var(--fw-bold)",
            color:          "rgb(var(--brand-primary))",
            cursor:         "pointer",
            flexShrink:     0,
          }}
        >
          {user.firstName[0]}{user.lastName[0]}
        </button>

        {/* Dropdown */}
        {open && (
          <div style={{
            position:  "absolute",
            top:       "calc(100% + 8px)",
            right:     0,
            minWidth:  "200px",
            borderRadius: "14px",
            background: "rgb(var(--surface))",
            border:    "1px solid rgb(var(--divider) / var(--divider-opacity))",
            boxShadow: "0 8px 32px rgb(var(--brand-dark) / 0.12)",
            overflow:  "hidden",
            zIndex:    50,
          }}>
            {/* User info */}
            <div style={{
              padding:      "12px 16px",
              borderBottom: "1px solid rgb(var(--divider) / var(--divider-opacity))",
            }}>
              <p style={{ margin: "0 0 2px", fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
                {user.firstName} {user.lastName}
              </p>
              <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                {user.email}
              </p>
            </div>

            {/* Actions */}
            {[
              ...(onNavigateToProfile ? [{
                label:   "My Profile",
                icon:    "👤",
                onClick: () => { setOpen(false); onNavigateToProfile(); },
                danger:  false,
              }] : []),
              {
                label:   "Change Password",
                icon:    "🔑",
                onClick: () => { setOpen(false); setChangePassOpen(true); },
                danger:  false,
              },
              {
                label:   "Sign Out",
                icon:    "→",
                onClick: () => { setOpen(false); logout(); },
                danger:  true,
              },
            ].map(({ label, icon, onClick, danger }) => (
              <button
                key={label}
                onClick={onClick}
                style={{
                  width:      "100%",
                  display:    "flex",
                  alignItems: "center",
                  gap:        "10px",
                  padding:    "10px 16px",
                  border:     "none",
                  background: "none",
                  cursor:     "pointer",
                  fontFamily: "inherit",
                  fontSize:   "var(--text-sm)",
                  fontWeight: "var(--fw-medium)",
                  color:      danger ? "rgb(var(--brand-danger))" : "rgb(var(--text))",
                  textAlign:  "left",
                }}
              >
                <span style={{ fontSize: "14px", opacity: 0.7 }}>{icon}</span>
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <ChangePasswordModal isOpen={changePassOpen} onClose={() => setChangePassOpen(false)} />
    </>
  );
}
"use client";

/* src/components/auth/ReAuthModal.tsx
 *
 * Shown when a session has expired and the user needs to re-authenticate
 * without losing their current page context.
 */

import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { Modal } from "@/components/Modal";

export function ReAuthModal() {
  const { sessionExpired, login, logout } = useAuth();
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState<string | null>(null);
  const [loading,  setLoading]  = useState(false);
  const { user } = useAuth();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setLoading(true);
    const result = await login(user.email, password);
    setLoading(false);
    if (result.error) setError(result.error);
    // On success sessionExpired is cleared inside login()
  }

  return (
    <Modal isOpen={sessionExpired} onClose={() => {}} title="Session Expired" hideClose>
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div style={{
          padding: "12px 14px", borderRadius: "10px",
          background: "rgb(var(--brand-warning) / 0.08)",
          border: "1px solid rgb(var(--brand-warning) / 0.2)",
          fontSize: "var(--text-sm)", color: "rgb(var(--brand-warning))",
        }}>
          Your session has expired. Please enter your password to continue.
        </div>

        {user && (
          <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
            Signed in as <strong style={{ color: "rgb(var(--text))" }}>{user.email}</strong>
          </p>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <label style={{ display: "block", marginBottom: "6px", fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoFocus
              autoComplete="current-password"
              style={{
                width: "100%", boxSizing: "border-box" as const,
                padding: "10px 12px", borderRadius: "10px",
                border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
                background: "rgb(var(--bg))", fontSize: "var(--text-sm)",
                color: "rgb(var(--text))", outline: "none", fontFamily: "inherit",
              }}
            />
          </div>

          {error && (
            <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--brand-danger))" }}>
              {error}
            </p>
          )}

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="button"
              onClick={logout}
              style={{
                flex: 1, padding: "10px", borderRadius: "10px", cursor: "pointer",
                fontFamily: "inherit", fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)",
                border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
                background: "transparent", color: "rgb(var(--muted))",
              }}
            >
              Sign out
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                flex: 2, padding: "10px", borderRadius: "10px", border: "none",
                background: loading ? "rgb(var(--brand-dark) / 0.1)" : "rgb(var(--brand-primary))",
                color: loading ? "rgb(var(--muted))" : "rgb(var(--brand-white))",
                fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
                cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
              }}
            >
              {loading && <span style={{ width: "13px", height: "13px", borderRadius: "50%", border: "2px solid rgb(var(--muted) / 0.3)", borderTopColor: "rgb(var(--muted))", animation: "spin 0.7s linear infinite", display: "inline-block" }} />}
              {loading ? "Verifying…" : "Continue"}
            </button>
          </div>
        </form>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </Modal>
  );
}
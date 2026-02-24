"use client";

/* src/app/(auth)/reset-password/page.tsx */
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CLUB_INFO } from "@/data/clubInfo";

const inputStyle = {
  width: "100%", boxSizing: "border-box" as const,
  padding: "11px 14px", borderRadius: "10px",
  border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
  background: "rgb(var(--bg))", fontSize: "var(--text-sm)",
  color: "rgb(var(--text))", outline: "none", fontFamily: "inherit",
};

function PasswordStrength({ password }: { password: string }) {
  const score =
    (password.length >= 8  ? 1 : 0) +
    (/[A-Z]/.test(password)  ? 1 : 0) +
    (/[0-9]/.test(password)  ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(password) ? 1 : 0);

  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const colors = [
    "rgb(var(--brand-dark) / 0.1)",
    "rgb(var(--brand-danger))",
    "rgb(var(--brand-warning))",
    "rgb(var(--brand-info))",
    "rgb(var(--brand-success))",
  ];

  if (!password) return null;

  return (
    <div style={{ marginTop: "8px" }}>
      <div style={{ display: "flex", gap: "4px", marginBottom: "4px" }}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} style={{
            flex: 1, height: "3px", borderRadius: "9999px",
            background: i <= score ? colors[score] : "rgb(var(--brand-dark) / 0.08)",
            transition: "background 0.2s ease",
          }} />
        ))}
      </div>
      <p style={{ margin: 0, fontSize: "var(--text-xs)", color: colors[score] }}>
        {labels[score]}
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  const [password,  setPassword]  = useState("");
  const [confirm,   setConfirm]   = useState("");
  const [showPass,  setShowPass]  = useState(false);
  const [error,     setError]     = useState<string | null>(null);
  const [done,      setDone]      = useState(false);
  const [loading,   setLoading]   = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters."); return;
    }
    if (password !== confirm) {
      setError("Passwords do not match."); return;
    }

    setLoading(true);
    // TODO: replace with real reset call e.g. supabase.auth.updateUser({ password })
    await new Promise((r) => setTimeout(r, 700));
    setLoading(false);
    setDone(true);
  }

  return (
    <div style={{
      minHeight: "100dvh", display: "grid",
      gridTemplateColumns: "1fr 1fr",
      background: "rgb(var(--bg))",
    }}>

      {/* Left branding */}
      <div style={{
        background: "rgb(var(--brand-dark))",
        display: "flex", flexDirection: "column",
        justifyContent: "space-between", padding: "48px",
        position: "relative", overflow: "hidden",
      }}
        className="auth-left-panel"
      >
        <div style={{ position: "absolute", top: "-80px", right: "-80px", width: "320px", height: "320px", borderRadius: "50%", background: "rgb(var(--brand-primary) / 0.15)" }} />
        <div style={{ position: "absolute", bottom: "-60px", left: "-60px", width: "240px", height: "240px", borderRadius: "50%", background: "rgb(var(--brand-primary) / 0.08)" }} />

        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: "rgb(var(--brand-primary))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", fontWeight: "var(--fw-bold)", color: "white" }}>C</div>
          <span style={{ fontSize: "var(--text-lg)", fontWeight: "var(--fw-bold)", color: "white", letterSpacing: "-0.02em" }}>{CLUB_INFO.name}</span>
        </div>

        <div style={{ position: "relative" }}>
          <h1 style={{ margin: "0 0 16px", fontSize: "clamp(28px, 3vw, 40px)", fontWeight: "var(--fw-bold)", color: "white", lineHeight: "1.15", letterSpacing: "-0.02em" }}>
            Set a new password
          </h1>
          <p style={{ margin: 0, fontSize: "var(--text-base)", color: "rgba(255,255,255,0.6)", lineHeight: "var(--lh-normal)", maxWidth: "300px" }}>
            Choose something strong that you haven't used before.
          </p>
        </div>

        <p style={{ position: "relative", margin: 0, fontSize: "var(--text-xs)", color: "rgba(255,255,255,0.35)" }}>{CLUB_INFO.tagline}</p>
      </div>

      {/* Right form */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "48px clamp(24px, 5vw, 64px)" }} className="auth-right-panel">
        <div style={{ width: "100%", maxWidth: "400px" }}>

          {done ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "20px", textAlign: "center" }}>
              <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: "rgb(var(--brand-success) / 0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px" }}>
                ✅
              </div>
              <div>
                <h2 style={{ margin: "0 0 8px", fontSize: "var(--text-2xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>Password updated</h2>
                <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>Your password has been changed. You can now sign in with your new password.</p>
              </div>
              <Link href="/login" style={{
                padding: "10px 24px", borderRadius: "10px", border: "none",
                background: "rgb(var(--brand-primary))", color: "rgb(var(--brand-white))",
                fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", textDecoration: "none",
              }}>
                Go to Login →
              </Link>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: "36px" }}>
                <h2 style={{ margin: "0 0 8px", fontSize: "var(--text-2xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))", letterSpacing: "-0.02em" }}>Choose a new password</h2>
                <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>At least 8 characters, ideally with a mix of letters, numbers, and symbols.</p>
              </div>

              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    New Password
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      type={showPass ? "text" : "password"}
                      value={password} required
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      style={{ ...inputStyle, paddingRight: "44px" }}
                    />
                    <button type="button" onClick={() => setShowPass((v) => !v)} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: "14px", color: "rgb(var(--muted))" }}>
                      {showPass ? "🙈" : "👁"}
                    </button>
                  </div>
                  <PasswordStrength password={password} />
                </div>

                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Confirm Password
                  </label>
                  <input
                    type={showPass ? "text" : "password"}
                    value={confirm} required
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    style={{
                      ...inputStyle,
                      borderColor: confirm && confirm !== password
                        ? "rgb(var(--brand-danger) / 0.5)"
                        : undefined,
                    }}
                  />
                </div>

                {error && (
                  <div style={{ padding: "10px 14px", borderRadius: "10px", background: "rgb(var(--brand-danger) / 0.08)", border: "1px solid rgb(var(--brand-danger) / 0.2)", fontSize: "var(--text-sm)", color: "rgb(var(--brand-danger))" }}>
                    {error}
                  </div>
                )}

                <button type="submit" disabled={loading} style={{
                  marginTop: "4px", padding: "12px", borderRadius: "10px", border: "none",
                  background: loading ? "rgb(var(--brand-dark) / 0.1)" : "rgb(var(--brand-primary))",
                  color: loading ? "rgb(var(--muted))" : "rgb(var(--brand-white))",
                  fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
                  cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                }}>
                  {loading && <span style={{ width: "14px", height: "14px", borderRadius: "50%", border: "2px solid rgb(var(--muted) / 0.3)", borderTopColor: "rgb(var(--muted))", animation: "authSpin 0.7s linear infinite", display: "inline-block" }} />}
                  {loading ? "Updating…" : "Set New Password"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes authSpin { to { transform: rotate(360deg); } }
        @media (max-width: 640px) {
          .auth-left-panel  { display: none !important; }
          .auth-right-panel { grid-column: 1 / -1; }
        }
      `}</style>
    </div>
  );
}
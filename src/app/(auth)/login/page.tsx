"use client";

/* src/app/(auth)/login/page.tsx */
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthContext";
import { CLUB_INFO } from "@/data/clubInfo";

const inputStyle = {
  width: "100%", boxSizing: "border-box" as const,
  padding: "11px 14px", borderRadius: "10px",
  border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
  background: "rgb(var(--bg))", fontSize: "var(--text-sm)",
  color: "rgb(var(--text))", outline: "none", fontFamily: "inherit",
  transition: "border-color 0.15s ease",
};

export default function LoginPage() {
  const { login }   = useAuth();
  const router      = useRouter();

  const [email,     setEmail]     = useState("");
  const [password,  setPassword]  = useState("");
  const [showPass,  setShowPass]  = useState(false);
  const [error,     setError]     = useState<string | null>(null);
  const [loading,   setLoading]   = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = await login(email, password);

    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      router.replace("/");
    }
  }

  return (
    <div style={{
      minHeight: "100dvh",
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      background: "rgb(var(--bg))",
    }}>

      {/* ── Left panel — branding ── */}
      <div style={{
        position: "relative",
        background: "rgb(var(--brand-dark))",
        display: "flex", flexDirection: "column",
        justifyContent: "space-between",
        padding: "48px",
        overflow: "hidden",
      }}
        className="auth-left-panel"
      >
        {/* Background pattern */}
        <div style={{
          position: "absolute", inset: 0, opacity: 0.04,
          backgroundImage: `radial-gradient(circle at 25% 25%, white 1px, transparent 1px),
                           radial-gradient(circle at 75% 75%, white 1px, transparent 1px)`,
          backgroundSize: "48px 48px",
        }} />

        {/* Decorative circles */}
        <div style={{
          position: "absolute", top: "-80px", right: "-80px",
          width: "320px", height: "320px", borderRadius: "50%",
          background: "rgb(var(--brand-primary) / 0.15)",
        }} />
        <div style={{
          position: "absolute", bottom: "-60px", left: "-60px",
          width: "240px", height: "240px", borderRadius: "50%",
          background: "rgb(var(--brand-primary) / 0.08)",
        }} />

        {/* Wordmark */}
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            width: "40px", height: "40px", borderRadius: "12px",
            background: "rgb(var(--brand-primary))",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "18px", fontWeight: "var(--fw-bold)", color: "white",
            flexShrink: 0,
          }}>
            C
          </div>
          <span style={{
            fontSize: "var(--text-lg)", fontWeight: "var(--fw-bold)",
            color: "white", letterSpacing: "-0.02em",
          }}>
            {CLUB_INFO.name}
          </span>
        </div>

        {/* Central copy */}
        <div style={{ position: "relative" }}>
          <h1 style={{
            margin: "0 0 16px",
            fontSize: "clamp(28px, 3vw, 40px)",
            fontWeight: "var(--fw-bold)",
            color: "white",
            lineHeight: "1.15",
            letterSpacing: "-0.02em",
          }}>
            Your club,<br />in one place.
          </h1>
          <p style={{
            margin: 0,
            fontSize: "var(--text-base)",
            color: "rgba(255,255,255,0.6)",
            lineHeight: "var(--lh-normal)",
            maxWidth: "320px",
          }}>
            Manage members, events, and communications — all from a single dashboard.
          </p>

          {/* Feature list */}
          <div style={{ marginTop: "32px", display: "flex", flexDirection: "column", gap: "12px" }}>
            {[
              "Season-based membership management",
              "Event registration & payment tracking",
              "Direct communications to any group",
            ].map((f) => (
              <div key={f} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{
                  width: "20px", height: "20px", borderRadius: "50%", flexShrink: 0,
                  background: "rgb(var(--brand-success) / 0.2)",
                  border: "1px solid rgb(var(--brand-success) / 0.4)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "10px", color: "rgb(var(--brand-success))",
                }}>
                  ✓
                </div>
                <span style={{ fontSize: "var(--text-sm)", color: "rgba(255,255,255,0.7)" }}>
                  {f}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer tagline */}
        <p style={{ position: "relative", margin: 0, fontSize: "var(--text-xs)", color: "rgba(255,255,255,0.35)" }}>
          {CLUB_INFO.tagline}
        </p>
      </div>

      {/* ── Right panel — form ── */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "48px clamp(24px, 5vw, 64px)",
      }}
        className="auth-right-panel"
      >
        <div style={{ width: "100%", maxWidth: "400px" }}>

          {/* Form header */}
          <div style={{ marginBottom: "36px" }}>
            <h2 style={{
              margin: "0 0 8px",
              fontSize: "var(--text-2xl)", fontWeight: "var(--fw-bold)",
              color: "rgb(var(--text))", letterSpacing: "-0.02em",
            }}>
              Welcome back
            </h2>
            <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
              Sign in to your club account
            </p>
          </div>

          {/* Dev hint */}
          <div style={{
            marginBottom: "24px", padding: "10px 14px", borderRadius: "10px",
            background: "rgb(var(--brand-info) / 0.06)",
            border: "1px solid rgb(var(--brand-info) / 0.2)",
            fontSize: "var(--text-xs)", color: "rgb(var(--brand-info))",
            lineHeight: "1.6",
          }}>
            <strong>Dev credentials</strong><br />
            Admin: admin@clubmanager.ie / admin123<br />
            Member: laura.doherty@example.com / member123
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

            {/* Email */}
            <div>
              <label style={{
                display: "block", marginBottom: "6px",
                fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
                color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em",
              }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
                style={inputStyle}
              />
            </div>

            {/* Password */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                <label style={{
                  fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
                  color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em",
                }}>
                  Password
                </label>
                <a href="/forgot-password" style={{
                  fontSize: "var(--text-xs)", color: "rgb(var(--brand-primary))",
                  textDecoration: "none", fontWeight: "var(--fw-medium)",
                }}>
                  Forgot password?
                </a>
              </div>
              <div style={{ position: "relative" }}>
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  style={{ ...inputStyle, paddingRight: "44px" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  style={{
                    position: "absolute", right: "12px", top: "50%",
                    transform: "translateY(-50%)",
                    background: "none", border: "none", cursor: "pointer",
                    fontSize: "14px", color: "rgb(var(--muted))", padding: "2px",
                  }}
                >
                  {showPass ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div style={{
                padding: "10px 14px", borderRadius: "10px",
                background: "rgb(var(--brand-danger) / 0.08)",
                border: "1px solid rgb(var(--brand-danger) / 0.2)",
                fontSize: "var(--text-sm)", color: "rgb(var(--brand-danger))",
              }}>
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: "4px",
                padding: "12px", borderRadius: "10px", border: "none",
                background: loading
                  ? "rgb(var(--brand-dark) / 0.1)"
                  : "rgb(var(--brand-primary))",
                color: loading ? "rgb(var(--muted))" : "rgb(var(--brand-white))",
                fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
                cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "inherit",
                transition: "background 0.15s ease",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
              }}
            >
              {loading && (
                <span style={{
                  width: "14px", height: "14px", borderRadius: "50%",
                  border: "2px solid rgb(var(--muted) / 0.3)",
                  borderTopColor: "rgb(var(--muted))",
                  animation: "authSpin 0.7s linear infinite",
                  display: "inline-block",
                }} />
              )}
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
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
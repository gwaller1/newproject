"use client";

/* src/app/(auth)/forgot-password/page.tsx */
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

export default function ForgotPasswordPage() {
  const [email,   setEmail]   = useState("");
  const [sent,    setSent]    = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    // TODO: replace with real password reset call e.g. supabase.auth.resetPasswordForEmail
    await new Promise((r) => setTimeout(r, 700));
    setLoading(false);
    setSent(true);
  }

  return (
    <div style={{
      minHeight: "100dvh", display: "grid",
      gridTemplateColumns: "1fr 1fr",
      background: "rgb(var(--bg))",
    }}>

      {/* Left branding panel — same as login */}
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
          <div style={{
            width: "40px", height: "40px", borderRadius: "12px",
            background: "rgb(var(--brand-primary))",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "18px", fontWeight: "var(--fw-bold)", color: "white",
          }}>C</div>
          <span style={{ fontSize: "var(--text-lg)", fontWeight: "var(--fw-bold)", color: "white", letterSpacing: "-0.02em" }}>
            {CLUB_INFO.name}
          </span>
        </div>

        <div style={{ position: "relative" }}>
          <h1 style={{ margin: "0 0 16px", fontSize: "clamp(28px, 3vw, 40px)", fontWeight: "var(--fw-bold)", color: "white", lineHeight: "1.15", letterSpacing: "-0.02em" }}>
            Forgotten your password?
          </h1>
          <p style={{ margin: 0, fontSize: "var(--text-base)", color: "rgba(255,255,255,0.6)", lineHeight: "var(--lh-normal)", maxWidth: "300px" }}>
            No problem. Enter your email and we'll send you a link to reset it.
          </p>
        </div>

        <p style={{ position: "relative", margin: 0, fontSize: "var(--text-xs)", color: "rgba(255,255,255,0.35)" }}>
          {CLUB_INFO.tagline}
        </p>
      </div>

      {/* Right form panel */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "48px clamp(24px, 5vw, 64px)",
      }}
        className="auth-right-panel"
      >
        <div style={{ width: "100%", maxWidth: "400px" }}>

          {sent ? (
            /* Success state */
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "20px", textAlign: "center" }}>
              <div style={{
                width: "64px", height: "64px", borderRadius: "50%",
                background: "rgb(var(--brand-success) / 0.1)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "28px",
              }}>
                ✉️
              </div>
              <div>
                <h2 style={{ margin: "0 0 8px", fontSize: "var(--text-2xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
                  Check your email
                </h2>
                <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))", lineHeight: "var(--lh-normal)" }}>
                  We've sent a password reset link to <strong>{email}</strong>. The link expires in 1 hour.
                </p>
              </div>
              <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                Didn't get it?{" "}
                <button
                  onClick={() => setSent(false)}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "rgb(var(--brand-primary))", fontSize: "inherit", fontFamily: "inherit", fontWeight: "var(--fw-semibold)", padding: 0 }}
                >
                  Try again
                </button>
              </p>
              <Link href="/login" style={{
                padding: "10px 24px", borderRadius: "10px",
                border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
                color: "rgb(var(--muted))", fontSize: "var(--text-sm)",
                fontWeight: "var(--fw-medium)", textDecoration: "none",
              }}>
                ← Back to login
              </Link>
            </div>
          ) : (
            /* Form state */
            <>
              <div style={{ marginBottom: "36px" }}>
                <h2 style={{ margin: "0 0 8px", fontSize: "var(--text-2xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))", letterSpacing: "-0.02em" }}>
                  Reset your password
                </h2>
                <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
                  We'll email you a link to set a new one.
                </p>
              </div>

              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Email address
                  </label>
                  <input
                    type="email" value={email} required
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    style={inputStyle}
                  />
                </div>

                <button type="submit" disabled={loading} style={{
                  padding: "12px", borderRadius: "10px", border: "none",
                  background: loading ? "rgb(var(--brand-dark) / 0.1)" : "rgb(var(--brand-primary))",
                  color: loading ? "rgb(var(--muted))" : "rgb(var(--brand-white))",
                  fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
                  cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                }}>
                  {loading && <span style={{ width: "14px", height: "14px", borderRadius: "50%", border: "2px solid rgb(var(--muted) / 0.3)", borderTopColor: "rgb(var(--muted))", animation: "authSpin 0.7s linear infinite", display: "inline-block" }} />}
                  {loading ? "Sending…" : "Send Reset Link"}
                </button>

                <p style={{ margin: 0, textAlign: "center", fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
                  <Link href="/login" style={{ color: "rgb(var(--brand-primary))", fontWeight: "var(--fw-medium)", textDecoration: "none" }}>
                    ← Back to login
                  </Link>
                </p>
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
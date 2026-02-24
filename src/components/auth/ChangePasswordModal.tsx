"use client";

/* src/components/auth/ChangePasswordModal.tsx */
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { Modal } from "@/components/Modal";

type Props = {
  isOpen:  boolean;
  onClose: () => void;
};

function PasswordStrength({ password }: { password: string }) {
  const score =
    (password.length >= 8           ? 1 : 0) +
    (/[A-Z]/.test(password)         ? 1 : 0) +
    (/[0-9]/.test(password)         ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(password)  ? 1 : 0);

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
      <div style={{ display: "flex", gap: "3px", marginBottom: "4px" }}>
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

export function ChangePasswordModal({ isOpen, onClose }: Props) {
  const { changePassword } = useAuth();

  const [current,  setCurrent]  = useState("");
  const [next,     setNext]     = useState("");
  const [confirm,  setConfirm]  = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error,    setError]    = useState<string | null>(null);
  const [success,  setSuccess]  = useState(false);
  const [loading,  setLoading]  = useState(false);

  function handleClose() {
    setCurrent(""); setNext(""); setConfirm("");
    setError(null); setSuccess(false); setLoading(false);
    onClose();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (next.length < 8) {
      setError("New password must be at least 8 characters."); return;
    }
    if (next !== confirm) {
      setError("New passwords do not match."); return;
    }

    setLoading(true);
    const result = await changePassword(current, next);
    setLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      setSuccess(true);
    }
  }

  const inputStyle = {
    width: "100%", boxSizing: "border-box" as const,
    padding: "10px 12px", borderRadius: "10px",
    border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
    background: "rgb(var(--bg))", fontSize: "var(--text-sm)",
    color: "rgb(var(--text))", outline: "none", fontFamily: "inherit",
  };

  const labelStyle = {
    display: "block" as const, marginBottom: "6px",
    fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)" as const,
    color: "rgb(var(--muted))", textTransform: "uppercase" as const,
    letterSpacing: "0.06em",
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Change Password">
      {success ? (
        /* Success state */
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "20px", padding: "16px 0", textAlign: "center" }}>
          <div style={{
            width: "56px", height: "56px", borderRadius: "50%",
            background: "rgb(var(--brand-success) / 0.1)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "26px",
          }}>
            ✅
          </div>
          <div>
            <h3 style={{ margin: "0 0 8px", fontSize: "var(--text-lg)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
              Password changed
            </h3>
            <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
              Your password has been updated successfully.
            </p>
          </div>
          <button onClick={handleClose} style={{
            padding: "10px 24px", borderRadius: "10px", border: "none",
            background: "rgb(var(--brand-primary))", color: "rgb(var(--brand-white))",
            fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
            cursor: "pointer", fontFamily: "inherit",
          }}>
            Done
          </button>
        </div>
      ) : (
        /* Form */
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

          {/* Current password */}
          <div>
            <label style={labelStyle}>Current Password</label>
            <div style={{ position: "relative" }}>
              <input
                type={showPass ? "text" : "password"}
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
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

          <div style={{ height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />

          {/* New password */}
          <div>
            <label style={labelStyle}>New Password</label>
            <input
              type={showPass ? "text" : "password"}
              value={next}
              onChange={(e) => setNext(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="new-password"
              style={inputStyle}
            />
            <PasswordStrength password={next} />
          </div>

          {/* Confirm new password */}
          <div>
            <label style={labelStyle}>Confirm New Password</label>
            <input
              type={showPass ? "text" : "password"}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="new-password"
              style={{
                ...inputStyle,
                borderColor: confirm && confirm !== next
                  ? "rgb(var(--brand-danger) / 0.5)"
                  : undefined,
              }}
            />
            {confirm && confirm !== next && (
              <p style={{ margin: "5px 0 0", fontSize: "var(--text-xs)", color: "rgb(var(--brand-danger))" }}>
                Passwords don't match
              </p>
            )}
          </div>

          {/* Error */}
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

          {/* Footer */}
          <div style={{
            display: "flex", gap: "10px", justifyContent: "flex-end",
            paddingTop: "8px",
            borderTop: "1px solid rgb(var(--divider) / var(--divider-opacity))",
          }}>
            <button
              type="button"
              onClick={handleClose}
              style={{
                padding: "9px 18px", borderRadius: "10px", cursor: "pointer",
                fontFamily: "inherit", fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)",
                border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
                background: "transparent", color: "rgb(var(--muted))",
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "9px 20px", borderRadius: "10px", border: "none",
                background: loading ? "rgb(var(--brand-dark) / 0.1)" : "rgb(var(--brand-primary))",
                color: loading ? "rgb(var(--muted))" : "rgb(var(--brand-white))",
                fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
                cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
              }}
            >
              {loading && <span style={{ width: "13px", height: "13px", borderRadius: "50%", border: "2px solid rgb(var(--muted) / 0.3)", borderTopColor: "rgb(var(--muted))", animation: "spin 0.7s linear infinite", display: "inline-block" }} />}
              {loading ? "Updating…" : "Update Password"}
            </button>
          </div>
        </form>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </Modal>
  );
}
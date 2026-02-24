"use client";

/* src/components/member/MemberProfile.tsx */
import { useState, type FormEvent } from "react";
import type { Member, PaymentRequest } from "@/types/club";
import { CURRENT_SEASON } from "@/data/demo";

type Props = {
  member:   Member;
  payments: PaymentRequest[];
  onNavigateToPayments: () => void;
};

const inputStyle = {
  width: "100%", boxSizing: "border-box" as const,
  padding: "10px 12px", borderRadius: "10px",
  border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
  background: "rgb(var(--bg))", fontSize: "var(--text-sm)",
  color: "rgb(var(--text))", outline: "none", fontFamily: "inherit",
};

const readonlyInputStyle = {
  ...inputStyle,
  background: "rgb(var(--brand-dark) / 0.03)",
  color: "rgb(var(--muted))",
  cursor: "not-allowed",
};

const labelStyle = {
  display: "block" as const, marginBottom: "6px",
  fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)" as const,
  color: "rgb(var(--muted))", textTransform: "uppercase" as const,
  letterSpacing: "0.06em",
};

function fmtDate(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IE", {
    day: "numeric", month: "long", year: "numeric",
  });
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px", margin: "8px 0 20px" }}>
      <span style={{
        fontSize: "var(--text-xs)", fontWeight: "var(--fw-bold)",
        color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.08em",
        whiteSpace: "nowrap",
      }}>
        {children}
      </span>
      <div style={{ flex: 1, height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />
    </div>
  );
}

export function MemberProfile({ member, payments, onNavigateToPayments }: Props) {
  // Editable fields
  const [phone,         setPhone]         = useState(member.phone ?? "");
  const [ecName,        setEcName]        = useState(member.emergencyContact?.name     ?? "");
  const [ecPhone,       setEcPhone]       = useState(member.emergencyContact?.phone    ?? "");
  const [ecRelation,    setEcRelation]    = useState(member.emergencyContact?.relation ?? "");

  const [editing,  setEditing]  = useState(false);
  const [saved,    setSaved]    = useState(false);
  const [loading,  setLoading]  = useState(false);

  // Payment summary
  const outstanding = payments.filter((r) => r.status === "pending" || r.status === "overdue");
  const paid        = payments.filter((r) => r.status === "paid");

  // Season status
  const isRegistered = !!member.registeredAt;
  const isPaid       = !!member.paidAt;

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    // TODO: wire to backend
    await new Promise((r) => setTimeout(r, 500));
    setLoading(false);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  function handleCancel() {
    setPhone(member.phone ?? "");
    setEcName(member.emergencyContact?.name ?? "");
    setEcPhone(member.emergencyContact?.phone ?? "");
    setEcRelation(member.emergencyContact?.relation ?? "");
    setEditing(false);
  }

  const tierLabels: Record<string, string> = {
    senior: "Senior", junior: "Junior", student: "Student",
    family: "Family", social: "Social",
  };
  const roleLabels: Record<string, string> = {
    member: "Member", coach: "Coach", committee: "Committee",
    treasurer: "Treasurer", secretary: "Secretary", chairperson: "Chairperson",
  };
  const statusLabels: Record<string, string> = {
    active: "Active", unpaid: "Unpaid", lapsed: "Lapsed", inactive: "Inactive",
  };
  const statusColors: Record<string, string> = {
    active: "var(--brand-success)", unpaid: "var(--brand-warning)",
    lapsed: "var(--brand-accent2)", inactive: "var(--brand-accent2)",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>

      {/* ── Hero ── */}
      <div style={{
        display: "flex", alignItems: "center", gap: "20px",
        marginBottom: "32px", flexWrap: "wrap",
      }}>
        <div style={{
          width: "72px", height: "72px", borderRadius: "18px", flexShrink: 0,
          background: "rgb(var(--brand-primary) / 0.1)",
          border: "2px solid rgb(var(--brand-primary) / 0.2)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "var(--text-2xl)", fontWeight: "var(--fw-bold)",
          color: "rgb(var(--brand-primary))",
        }}>
          {member.firstName[0]}{member.lastName[0]}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2 style={{ margin: "0 0 4px", fontSize: "var(--text-2xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))", letterSpacing: "-0.02em" }}>
            {member.firstName} {member.lastName}
          </h2>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <span style={{
              fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
              color: `rgb(${statusColors[member.status]})`,
              background: `rgb(${statusColors[member.status]} / 0.1)`,
              border: `1px solid rgb(${statusColors[member.status]} / 0.2)`,
              borderRadius: "9999px", padding: "2px 8px",
              textTransform: "uppercase", letterSpacing: "0.04em",
            }}>
              {statusLabels[member.status]}
            </span>
            <span style={{ fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
              {tierLabels[member.tier]} Member · {roleLabels[member.role]}
            </span>
          </div>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {saved && (
            <span style={{
              fontSize: "var(--text-xs)", color: "rgb(var(--brand-success))",
              fontWeight: "var(--fw-semibold)", display: "flex", alignItems: "center", gap: "4px",
            }}>
              ✅ Saved
            </span>
          )}
          {!editing ? (
            <button onClick={() => setEditing(true)} style={{
              padding: "8px 16px", borderRadius: "10px",
              border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
              background: "transparent", color: "rgb(var(--text))",
              fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
              cursor: "pointer", fontFamily: "inherit",
              display: "flex", alignItems: "center", gap: "6px",
            }}>
              ✏️ Edit Details
            </button>
          ) : null}
        </div>
      </div>

      {/* ── Season status card ── */}
      <div style={{
        padding: "16px 20px", borderRadius: "14px", marginBottom: "28px",
        background: isPaid
          ? "rgb(var(--brand-success) / 0.04)"
          : "rgb(var(--brand-warning) / 0.05)",
        border: `1px solid ${isPaid ? "rgb(var(--brand-success) / 0.15)" : "rgb(var(--brand-warning) / 0.2)"}`,
        display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "16px",
      }}>
        {[
          { label: "Season",       value: CURRENT_SEASON.label,                       icon: "📅" },
          { label: "Registered",   value: isRegistered ? fmtDate(member.registeredAt) : "Not registered", icon: "📋" },
          { label: "Fee Paid",     value: isPaid ? fmtDate(member.paidAt) : "⚠ Unpaid", icon: "💳", warn: !isPaid },
          { label: "Member Since", value: fmtDate(member.memberSince),                icon: "🏅" },
        ].map(({ label, value, icon, warn }) => (
          <div key={label}>
            <p style={{ margin: "0 0 3px", fontSize: "var(--text-xs)", color: "rgb(var(--muted))", fontWeight: "var(--fw-semibold)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              {icon} {label}
            </p>
            <p style={{ margin: 0, fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: warn ? "rgb(var(--brand-warning))" : "rgb(var(--text))" }}>
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* ── Payment summary ── */}
      {payments.length > 0 && (
        <>
          <SectionHeading>Payments</SectionHeading>
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "14px 16px", borderRadius: "12px", marginBottom: "28px",
            background: outstanding.length > 0
              ? "rgb(var(--brand-warning) / 0.05)"
              : "rgb(var(--brand-success) / 0.04)",
            border: `1px solid ${outstanding.length > 0 ? "rgb(var(--brand-warning) / 0.2)" : "rgb(var(--brand-success) / 0.15)"}`,
            flexWrap: "wrap", gap: "12px",
          }}>
            <div>
              {outstanding.length > 0 ? (
                <>
                  <p style={{ margin: "0 0 2px", fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--brand-warning))" }}>
                    {outstanding.length} outstanding payment{outstanding.length !== 1 ? "s" : ""}
                  </p>
                  <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                    {paid.length} paid this season
                  </p>
                </>
              ) : (
                <p style={{ margin: 0, fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--brand-success))" }}>
                  ✅ All payments up to date · {paid.length} paid this season
                </p>
              )}
            </div>
            <button onClick={onNavigateToPayments} style={{
              padding: "7px 14px", borderRadius: "8px",
              border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
              background: "transparent", color: "rgb(var(--brand-primary))",
              fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
              cursor: "pointer", fontFamily: "inherit",
            }}>
              View all payments →
            </button>
          </div>
        </>
      )}

      {/* ── Contact details form ── */}
      <form onSubmit={handleSave}>
        <SectionHeading>Contact Details</SectionHeading>
        <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "28px" }}>

          {/* Read-only fields */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <label style={labelStyle}>First Name</label>
              <input value={member.firstName} readOnly style={readonlyInputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Last Name</label>
              <input value={member.lastName} readOnly style={readonlyInputStyle} />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Email</label>
            <input value={member.email} readOnly style={readonlyInputStyle} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <label style={labelStyle}>Date of Birth</label>
              <input value={member.dateOfBirth ? new Date(member.dateOfBirth).toLocaleDateString("en-IE") : "—"} readOnly style={readonlyInputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Membership Tier</label>
              <input value={tierLabels[member.tier]} readOnly style={readonlyInputStyle} />
            </div>
          </div>

          <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
            Name, email, date of birth, and tier can only be updated by a club administrator. Contact your secretary to request changes.
          </p>

          <div style={{ height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />

          {/* Editable: phone */}
          <div>
            <label style={labelStyle}>Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+353 87 000 0000"
              readOnly={!editing}
              style={editing ? inputStyle : readonlyInputStyle}
            />
          </div>
        </div>

        {/* ── Emergency contact ── */}
        <SectionHeading>Emergency Contact</SectionHeading>
        <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginBottom: "28px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <label style={labelStyle}>Full Name</label>
              <input
                type="text" value={ecName}
                onChange={(e) => setEcName(e.target.value)}
                placeholder="Jane Smith"
                readOnly={!editing}
                style={editing ? inputStyle : readonlyInputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Relationship</label>
              <input
                type="text" value={ecRelation}
                onChange={(e) => setEcRelation(e.target.value)}
                placeholder="e.g. Parent, Spouse"
                readOnly={!editing}
                style={editing ? inputStyle : readonlyInputStyle}
              />
            </div>
          </div>
          <div>
            <label style={labelStyle}>Phone Number</label>
            <input
              type="tel" value={ecPhone}
              onChange={(e) => setEcPhone(e.target.value)}
              placeholder="+353 87 000 0000"
              readOnly={!editing}
              style={editing ? inputStyle : readonlyInputStyle}
            />
          </div>
        </div>

        {/* Save / cancel */}
        {editing && (
          <div style={{
            display: "flex", gap: "10px", justifyContent: "flex-end",
            paddingTop: "16px",
            borderTop: "1px solid rgb(var(--divider) / var(--divider-opacity))",
          }}>
            <button type="button" onClick={handleCancel} style={{
              padding: "9px 18px", borderRadius: "10px", cursor: "pointer",
              fontFamily: "inherit", fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)",
              border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
              background: "transparent", color: "rgb(var(--muted))",
            }}>
              Cancel
            </button>
            <button type="submit" disabled={loading} style={{
              padding: "9px 20px", borderRadius: "10px", border: "none",
              background: loading ? "rgb(var(--brand-dark) / 0.1)" : "rgb(var(--brand-primary))",
              color: loading ? "rgb(var(--muted))" : "rgb(var(--brand-white))",
              fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
              cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit",
              display: "flex", alignItems: "center", gap: "8px",
            }}>
              {loading && <span style={{ width: "13px", height: "13px", borderRadius: "50%", border: "2px solid rgb(var(--muted) / 0.3)", borderTopColor: "rgb(var(--muted))", animation: "spin 0.7s linear infinite", display: "inline-block" }} />}
              {loading ? "Saving…" : "Save Changes"}
            </button>
          </div>
        )}
      </form>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
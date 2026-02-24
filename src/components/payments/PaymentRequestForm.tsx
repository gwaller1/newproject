"use client";

/* src/components/payments/PaymentRequestForm.tsx */
import { useState, type FormEvent } from "react";
import type { Member } from "@/types/club";

type Props = {
  members:  Member[];
  onClose:  () => void;
};

type AssignMode = "individual" | "group" | "all";

const GROUP_OPTIONS = [
  { value: "active",    label: "All Active Members"   },
  { value: "unpaid",    label: "Unpaid Members"        },
  { value: "senior",    label: "Senior Tier"           },
  { value: "junior",    label: "Junior Tier"           },
  { value: "student",   label: "Student Tier"          },
  { value: "family",    label: "Family Tier"           },
  { value: "social",    label: "Social Tier"           },
  { value: "coaches",   label: "Coaches"               },
  { value: "committee", label: "Committee Members"     },
];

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

export function PaymentRequestForm({ members, onClose }: Props) {
  const [title,        setTitle]        = useState("");
  const [description,  setDescription]  = useState("");
  const [amountStr,    setAmountStr]    = useState("");
  const [dueDate,      setDueDate]      = useState("");
  const [assignMode,   setAssignMode]   = useState<AssignMode>("group");
  const [selectedGroup, setSelectedGroup] = useState("active");
  const [selectedIds,   setSelectedIds]   = useState<string[]>([]);
  const [submitted,    setSubmitted]    = useState(false);
  const [loading,      setLoading]      = useState(false);

  function toggleMember(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  // Estimate recipient count
  const recipientCount =
    assignMode === "all"        ? members.length :
    assignMode === "individual" ? selectedIds.length :
    assignMode === "group"      ? "varies" : 0;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    // TODO: wire to backend — create PaymentBatch + individual PaymentRequests
    await new Promise((r) => setTimeout(r, 600));
    setLoading(false);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "20px", padding: "24px 0", textAlign: "center" }}>
        <div style={{
          width: "60px", height: "60px", borderRadius: "50%",
          background: "rgb(var(--brand-success) / 0.1)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "28px",
        }}>
          💳
        </div>
        <div>
          <h3 style={{ margin: "0 0 6px", fontSize: "var(--text-xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
            Payment requests created
          </h3>
          <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
            Requests for <strong>{title}</strong> have been sent to the assigned members.
          </p>
        </div>
        <button onClick={onClose} style={{
          padding: "10px 24px", borderRadius: "10px", border: "none",
          background: "rgb(var(--brand-primary))", color: "rgb(var(--brand-white))",
          fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
          cursor: "pointer", fontFamily: "inherit",
        }}>
          Done
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "18px" }}>

      {/* Title */}
      <div>
        <label style={labelStyle}>Title</label>
        <input
          type="text" value={title} required
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Annual Membership Fee 2024/25"
          style={inputStyle}
        />
      </div>

      {/* Description */}
      <div>
        <label style={labelStyle}>Description <span style={{ textTransform: "none", fontWeight: "normal" }}>(optional)</span></label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Additional details shown to members…"
          rows={2}
          style={{ ...inputStyle, resize: "vertical" }}
        />
      </div>

      {/* Amount + due date */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <div>
          <label style={labelStyle}>Amount (€)</label>
          <div style={{ position: "relative" }}>
            <span style={{
              position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)",
              fontSize: "var(--text-sm)", color: "rgb(var(--muted))", pointerEvents: "none",
            }}>€</span>
            <input
              type="number" min="0" step="0.01" required
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              placeholder="0.00"
              style={{ ...inputStyle, paddingLeft: "26px" }}
            />
          </div>
        </div>
        <div>
          <label style={labelStyle}>Due Date</label>
          <input
            type="date" required
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            style={inputStyle}
          />
        </div>
      </div>

      <div style={{ height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />

      {/* Assign mode */}
      <div>
        <label style={labelStyle}>Assign To</label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
          {([
            { id: "group",      label: "Group",       icon: "👥" },
            { id: "all",        label: "All Members", icon: "🌐" },
            { id: "individual", label: "Individuals", icon: "🎯" },
          ] as { id: AssignMode; label: string; icon: string }[]).map(({ id, label, icon }) => (
            <button
              key={id} type="button"
              onClick={() => setAssignMode(id)}
              style={{
                padding: "10px 8px", borderRadius: "10px",
                border: "1px solid",
                borderColor: assignMode === id ? "rgb(var(--brand-primary) / 0.3)" : "rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
                background: assignMode === id ? "rgb(var(--brand-primary) / 0.06)" : "transparent",
                color: assignMode === id ? "rgb(var(--brand-primary))" : "rgb(var(--muted))",
                fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
                cursor: "pointer", fontFamily: "inherit",
                display: "flex", flexDirection: "column", alignItems: "center", gap: "4px",
              }}
            >
              <span style={{ fontSize: "18px" }}>{icon}</span>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Group picker */}
      {assignMode === "group" && (
        <div>
          <label style={labelStyle}>Group</label>
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            style={{ ...inputStyle, appearance: "none" as const }}
          >
            {GROUP_OPTIONS.map((g) => (
              <option key={g.value} value={g.value}>{g.label}</option>
            ))}
          </select>
        </div>
      )}

      {/* Individual picker */}
      {assignMode === "individual" && (
        <div>
          <label style={labelStyle}>Select Members ({selectedIds.length} selected)</label>
          <div style={{
            maxHeight: "200px", overflowY: "auto",
            border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
            borderRadius: "10px", background: "rgb(var(--bg))",
          }}>
            {members.map((m, i) => (
              <label key={m.id} style={{
                display: "flex", alignItems: "center", gap: "10px",
                padding: "9px 12px", cursor: "pointer",
                borderBottom: i < members.length - 1 ? "1px solid rgb(var(--divider) / var(--divider-opacity))" : "none",
                background: selectedIds.includes(m.id) ? "rgb(var(--brand-primary) / 0.04)" : "transparent",
              }}>
                <input
                  type="checkbox"
                  checked={selectedIds.includes(m.id)}
                  onChange={() => toggleMember(m.id)}
                  style={{ accentColor: "rgb(var(--brand-primary))" }}
                />
                <span style={{ fontSize: "var(--text-sm)", color: "rgb(var(--text))" }}>
                  {m.firstName} {m.lastName}
                </span>
                <span style={{ marginLeft: "auto", fontSize: "var(--text-xs)", color: "rgb(var(--muted))", textTransform: "capitalize" }}>
                  {m.tier}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Recipient preview */}
      {amountStr && (
        <div style={{
          padding: "12px 14px", borderRadius: "10px",
          background: "rgb(var(--brand-info) / 0.05)",
          border: "1px solid rgb(var(--brand-info) / 0.15)",
          fontSize: "var(--text-sm)", color: "rgb(var(--brand-info))",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <span>
            Sending to{" "}
            <strong>
              {assignMode === "group"      ? GROUP_OPTIONS.find((g) => g.value === selectedGroup)?.label :
               assignMode === "all"        ? "all members" :
               `${selectedIds.length} member${selectedIds.length !== 1 ? "s" : ""}`}
            </strong>
          </span>
          {assignMode !== "group" && typeof recipientCount === "number" && recipientCount > 0 && (
            <strong>
              Total: €{(parseFloat(amountStr || "0") * recipientCount).toFixed(2)}
            </strong>
          )}
        </div>
      )}

      {/* Footer */}
      <div style={{
        display: "flex", gap: "10px", justifyContent: "flex-end",
        paddingTop: "8px",
        borderTop: "1px solid rgb(var(--divider) / var(--divider-opacity))",
      }}>
        <button type="button" onClick={onClose} style={{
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
          {loading ? "Creating…" : "Send Payment Requests"}
        </button>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </form>
  );
}
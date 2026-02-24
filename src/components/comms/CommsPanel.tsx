"use client";

/* src/components/comms/CommsPanel.tsx */
import { useState, useMemo } from "react";
import type { Member, RecipientGroup } from "@/types/club";

type Props = { members: Member[] };

const GROUPS: { value: RecipientGroup; label: string; description: string }[] = [
  { value: "all",       label: "All Members",     description: "Every member regardless of status or tier"     },
  { value: "active",    label: "Active",           description: "Members paid up for the current season"        },
  { value: "unpaid",    label: "Unpaid",           description: "Registered this season but payment outstanding" },
  { value: "lapsed",    label: "Lapsed",           description: "Members who haven't renewed this season"        },
  { value: "senior",    label: "Senior",           description: "Senior tier members"                            },
  { value: "junior",    label: "Junior",           description: "Junior tier members"                            },
  { value: "student",   label: "Student",          description: "Student tier members"                           },
  { value: "family",    label: "Family",           description: "Family membership holders"                      },
  { value: "social",    label: "Social",           description: "Non-playing / social members"                   },
  { value: "coaches",   label: "Coaches",          description: "Members with a coach role"                      },
  { value: "committee", label: "Committee",        description: "Members with any committee role"                },
];

function resolveRecipients(members: Member[], groups: RecipientGroup[]): Member[] {
  if (groups.length === 0) return [];
  const seen = new Set<string>();
  const result: Member[] = [];
  for (const g of groups) {
    for (const m of members) {
      if (seen.has(m.id)) continue;
      const match =
        g === "all"       ? true :
        g === "active"    ? m.status === "active"    :
        g === "unpaid"    ? m.status === "unpaid"    :
        g === "lapsed"    ? m.status === "lapsed"    :
        g === "senior"    ? m.tier   === "senior"    :
        g === "junior"    ? m.tier   === "junior"    :
        g === "student"   ? m.tier   === "student"   :
        g === "family"    ? m.tier   === "family"    :
        g === "social"    ? m.tier   === "social"    :
        g === "coaches"   ? m.role   === "coach"     :
        g === "committee" ? (m.role !== "member" && m.role !== "coach") : false;
      if (match) { seen.add(m.id); result.push(m); }
    }
  }
  return result;
}

const inputStyle = {
  width: "100%", boxSizing: "border-box" as const,
  padding: "9px 12px", borderRadius: "10px",
  border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
  background: "rgb(var(--bg))", fontSize: "var(--text-sm)",
  color: "rgb(var(--text))", outline: "none", fontFamily: "inherit",
};

const sectionLabelStyle = {
  margin: "0 0 12px",
  fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)" as const,
  color: "rgb(var(--muted))", textTransform: "uppercase" as const, letterSpacing: "0.06em",
};

export function CommsPanel({ members }: Props) {
  const [selectedGroups, setSelectedGroups] = useState<RecipientGroup[]>([]);
  const [subject, setSubject] = useState("");
  const [body,    setBody]    = useState("");
  const [sent,    setSent]    = useState(false);

  const recipients = useMemo(
    () => resolveRecipients(members, selectedGroups),
    [members, selectedGroups]
  );

  function toggleGroup(g: RecipientGroup) {
    setSelectedGroups((prev) =>
      prev.includes(g) ? prev.filter((v) => v !== g) : [...prev, g]
    );
  }

  function handleSend() {
    if (!subject.trim() || !body.trim() || recipients.length === 0) return;
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setSubject("");
      setBody("");
      setSelectedGroups([]);
    }, 3000);
  }

  const canSend = subject.trim().length > 0 && body.trim().length > 0 && recipients.length > 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>

      {/* ── Step 1: Recipients ── */}
      <section>
        <p style={sectionLabelStyle}>1 — Select Recipient Groups</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {GROUPS.map(({ value, label, description }) => {
            const active = selectedGroups.includes(value);
            const count  = resolveRecipients(members, [value]).length;
            return (
              <button
                key={value}
                onClick={() => toggleGroup(value)}
                title={description}
                style={{
                  display: "flex", alignItems: "center", gap: "8px",
                  padding: "8px 14px", borderRadius: "10px", cursor: "pointer",
                  fontFamily: "inherit", fontSize: "var(--text-sm)",
                  fontWeight: active ? "var(--fw-semibold)" : "var(--fw-medium)",
                  border: "1px solid",
                  borderColor: active
                    ? "rgb(var(--brand-primary) / 0.3)"
                    : "rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
                  background: active
                    ? "rgb(var(--brand-primary) / 0.08)"
                    : "rgb(var(--brand-dark) / 0.03)",
                  color: active ? "rgb(var(--brand-primary))" : "rgb(var(--text))",
                  transition: "all 0.15s ease",
                }}
              >
                {active && <span style={{ fontSize: "12px", lineHeight: 1 }}>✓</span>}
                {label}
                <span style={{
                  fontSize: "11px", fontWeight: "var(--fw-bold)",
                  padding: "1px 6px", borderRadius: "9999px",
                  background: active ? "rgb(var(--brand-primary) / 0.15)" : "rgb(var(--brand-dark) / 0.07)",
                  color: active ? "rgb(var(--brand-primary))" : "rgb(var(--muted))",
                }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Recipient preview */}
        {recipients.length > 0 && (
          <div style={{
            marginTop: "14px", padding: "12px 14px", borderRadius: "10px",
            background: "rgb(var(--brand-primary) / 0.05)",
            border: "1px solid rgb(var(--brand-primary) / 0.1)",
          }}>
            <p style={{ margin: "0 0 8px", fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--brand-primary))" }}>
              {recipients.length} recipient{recipients.length !== 1 ? "s" : ""} selected
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {recipients.slice(0, 14).map((m) => (
                <span key={m.id} style={{
                  fontSize: "var(--text-xs)", color: "rgb(var(--text))",
                  background: "rgb(var(--surface))",
                  border: "1px solid rgb(var(--divider) / var(--divider-opacity))",
                  borderRadius: "6px", padding: "3px 8px",
                }}>
                  {m.firstName} {m.lastName}
                </span>
              ))}
              {recipients.length > 14 && (
                <span style={{ fontSize: "var(--text-xs)", color: "rgb(var(--muted))", padding: "3px 4px" }}>
                  +{recipients.length - 14} more
                </span>
              )}
            </div>
          </div>
        )}
      </section>

      {/* ── Step 2: Compose ── */}
      <section>
        <p style={sectionLabelStyle}>2 — Compose Email</p>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div>
            <label style={{ ...sectionLabelStyle, margin: "0 0 6px" }}>Subject</label>
            <input
              type="text"
              placeholder="e.g. Training cancelled this Saturday"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={{ ...sectionLabelStyle, margin: "0 0 6px" }}>Message</label>
            <textarea
              placeholder="Write your message here…"
              rows={8}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              style={{ ...inputStyle, resize: "vertical", lineHeight: "1.6" }}
            />
          </div>
        </div>
      </section>

      {/* ── Step 3: Send ── */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        gap: "12px", flexWrap: "wrap",
      }}>
        <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
          {sent
            ? "✓ Email sent successfully."
            : recipients.length === 0
            ? "Select at least one recipient group above."
            : !subject.trim() || !body.trim()
            ? "Add a subject and message to continue."
            : `Ready to send to ${recipients.length} member${recipients.length !== 1 ? "s" : ""}.`}
        </p>

        <button
          onClick={handleSend}
          disabled={!canSend}
          style={{
            padding: "10px 24px", borderRadius: "10px", border: "none",
            background: sent
              ? "rgb(var(--brand-success))"
              : canSend
              ? "rgb(var(--brand-primary))"
              : "rgb(var(--brand-dark) / 0.1)",
            color: canSend || sent ? "rgb(var(--brand-white))" : "rgb(var(--muted))",
            fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
            cursor: canSend ? "pointer" : "not-allowed",
            fontFamily: "inherit", transition: "background 0.2s ease",
          }}
        >
          {sent
            ? "✓ Sent!"
            : `Send Email${recipients.length > 0 ? ` (${recipients.length})` : ""}`}
        </button>
      </div>
    </div>
  );
}
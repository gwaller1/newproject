"use client";

/* src/components/season/SeasonManager.tsx */
import { useState, type FormEvent } from "react";
import type { Season, SeasonType, ClubSettings, Member, PaymentRequest } from "@/types/club";
import { Modal } from "@/components/Modal";
import { useModal } from "@/hooks/useModal";

type Props = {
  currentSeason:  Season;
  pastSeasons:    Season[];
  settings:       ClubSettings;
  members:        Member[];
  payments:       PaymentRequest[];
  onSettingsChange: (s: ClubSettings) => void;
  onSeasonChange:   (current: Season, past: Season[]) => void;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IE", {
    day: "numeric", month: "short", year: "numeric",
  });
}

function fmtCurrency(cents: number) {
  return new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(cents / 100);
}

function addYear(iso: string): string {
  const d = new Date(iso);
  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().split("T")[0];
}

function toInputDate(iso: string) {
  return iso.split("T")[0];
}

/** Suggest next season dates based on type */
function suggestNextSeason(current: Season, settings: ClubSettings): { label: string; startsAt: string; endsAt: string } {
  const currentEnd = new Date(current.endsAt);
  switch (current.type) {
    case "calendar": {
      const y = currentEnd.getFullYear() + 1;
      return { label: `${y}`, startsAt: `${y}-01-01`, endsAt: `${y}-12-31` };
    }
    case "rolling": {
      const start = addYear(current.startsAt);
      const end   = addYear(current.endsAt);
      return { label: `${start.slice(0, 7)}`, startsAt: start, endsAt: end };
    }
    case "custom-annual": {
      const m = String(settings.annualStartMonth).padStart(2, "0");
      const d = String(settings.annualStartDay).padStart(2, "0");
      const startYear = currentEnd.getFullYear();
      const endYear   = startYear + 1;
      const start = `${startYear}-${m}-${d}`;
      // end is one day before same date next year
      const endDate = new Date(`${endYear}-${m}-${d}`);
      endDate.setDate(endDate.getDate() - 1);
      const end = endDate.toISOString().split("T")[0];
      // Label like "2025/26"
      const label = `${startYear}/${String(endYear).slice(2)}`;
      return { label, startsAt: start, endsAt: end };
    }
    default: { // fixed
      const start = addYear(current.startsAt);
      const end   = addYear(current.endsAt);
      const sy = new Date(start).getFullYear();
      const ey = new Date(end).getFullYear();
      const label = sy === ey ? `${sy}` : `${sy}/${String(ey).slice(2)}`;
      return { label, startsAt: start, endsAt: end };
    }
  }
}

const SEASON_TYPE_CONFIG: Record<SeasonType, { label: string; description: string; icon: string }> = {
  "fixed":          { label: "Fixed Dates",    icon: "📅", description: "Custom start and end dates each season" },
  "calendar":       { label: "Calendar Year",  icon: "🗓", description: "January 1st to December 31st" },
  "rolling":        { label: "Rolling 12 Months", icon: "🔄", description: "12 months from a chosen start date" },
  "custom-annual":  { label: "Custom Annual",  icon: "⚙️", description: "Same start day/month every year (e.g. 1 Sep – 31 Aug)" },
};

const inputStyle = {
  width: "100%", boxSizing: "border-box" as const,
  padding: "9px 12px", borderRadius: "10px",
  border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
  background: "rgb(var(--bg))", fontSize: "var(--text-sm)",
  color: "rgb(var(--text))", outline: "none", fontFamily: "inherit",
};
const labelStyle = {
  display: "block" as const, marginBottom: "6px",
  fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)" as const,
  color: "rgb(var(--muted))", textTransform: "uppercase" as const, letterSpacing: "0.06em",
};

// ─── Settings panel ───────────────────────────────────────────────────────────

function SettingsPanel({ settings, onChange }: { settings: ClubSettings; onChange: (s: ClubSettings) => void }) {
  const [local, setLocal] = useState(settings);
  const [saved, setSaved] = useState(false);

  function update<K extends keyof ClubSettings>(key: K, value: ClubSettings[K]) {
    setLocal((prev) => ({ ...prev, [key]: value }));
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    onChange(local);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  return (
    <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

      {/* Default season type */}
      <div>
        <label style={labelStyle}>Default Season Type</label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "8px" }}>
          {(Object.entries(SEASON_TYPE_CONFIG) as [SeasonType, typeof SEASON_TYPE_CONFIG[SeasonType]][]).map(([type, { label, icon, description }]) => (
            <button
              key={type} type="button"
              onClick={() => update("defaultSeasonType", type)}
              style={{
                padding: "12px 14px", borderRadius: "12px", textAlign: "left",
                border: "1px solid",
                borderColor: local.defaultSeasonType === type ? "rgb(var(--brand-primary) / 0.3)" : "rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
                background: local.defaultSeasonType === type ? "rgb(var(--brand-primary) / 0.06)" : "transparent",
                cursor: "pointer", fontFamily: "inherit",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                <span style={{ fontSize: "16px" }}>{icon}</span>
                <span style={{ fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: local.defaultSeasonType === type ? "rgb(var(--brand-primary))" : "rgb(var(--text))" }}>
                  {label}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))", lineHeight: "1.4" }}>
                {description}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Custom annual start */}
      {local.defaultSeasonType === "custom-annual" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <div>
            <label style={labelStyle}>Start Month</label>
            <select value={local.annualStartMonth} onChange={(e) => update("annualStartMonth", Number(e.target.value))}
              style={{ ...inputStyle, appearance: "none" as const }}>
              {MONTHS.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Start Day</label>
            <input type="number" min={1} max={31} value={local.annualStartDay}
              onChange={(e) => update("annualStartDay", Number(e.target.value))}
              style={inputStyle} />
          </div>
        </div>
      )}

      <div style={{ height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />

      {/* Member reset preference */}
      <div>
        <p style={{ ...labelStyle, display: "block", marginBottom: "12px" }}>
          When a New Season Opens
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {[
            {
              value: true,
              label: "Reset all active members to Unpaid",
              description: "Members must re-register each season. Recommended for clubs with annual fees.",
              icon: "🔄",
            },
            {
              value: false,
              label: "Keep active members as Active",
              description: "Only lapsed and inactive members are flagged. Good for rolling memberships.",
              icon: "✅",
            },
          ].map(({ value, label, description, icon }) => (
            <button
              key={String(value)} type="button"
              onClick={() => update("autoResetMembersOnNewSeason", value)}
              style={{
                padding: "12px 14px", borderRadius: "12px", textAlign: "left",
                border: "1px solid",
                borderColor: local.autoResetMembersOnNewSeason === value ? "rgb(var(--brand-primary) / 0.3)" : "rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
                background: local.autoResetMembersOnNewSeason === value ? "rgb(var(--brand-primary) / 0.06)" : "transparent",
                cursor: "pointer", fontFamily: "inherit",
                display: "flex", alignItems: "flex-start", gap: "12px",
              }}
            >
              <span style={{ fontSize: "18px", lineHeight: 1, marginTop: "2px" }}>{icon}</span>
              <div>
                <p style={{ margin: "0 0 3px", fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: local.autoResetMembersOnNewSeason === value ? "rgb(var(--brand-primary))" : "rgb(var(--text))" }}>
                  {label}
                </p>
                <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))", lineHeight: "1.4" }}>
                  {description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div style={{ height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />

      {/* Comms preference */}
      <div>
        <p style={{ ...labelStyle, display: "block", marginBottom: "12px" }}>
          End-of-Season Communications
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {[
            {
              value: true,
              label: "Auto-generate draft emails",
              description: "The end-of-season workflow creates draft emails for unpaid and lapsed members. Review before sending.",
              icon: "✉️",
            },
            {
              value: false,
              label: "Flag only — I'll handle comms separately",
              description: "Members are flagged in the system but no emails are drafted automatically.",
              icon: "🚩",
            },
          ].map(({ value, label, description, icon }) => (
            <button
              key={String(value)} type="button"
              onClick={() => update("autoGenerateSeasonComms", value)}
              style={{
                padding: "12px 14px", borderRadius: "12px", textAlign: "left",
                border: "1px solid",
                borderColor: local.autoGenerateSeasonComms === value ? "rgb(var(--brand-primary) / 0.3)" : "rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
                background: local.autoGenerateSeasonComms === value ? "rgb(var(--brand-primary) / 0.06)" : "transparent",
                cursor: "pointer", fontFamily: "inherit",
                display: "flex", alignItems: "flex-start", gap: "12px",
              }}
            >
              <span style={{ fontSize: "18px", lineHeight: 1, marginTop: "2px" }}>{icon}</span>
              <div>
                <p style={{ margin: "0 0 3px", fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: local.autoGenerateSeasonComms === value ? "rgb(var(--brand-primary))" : "rgb(var(--text))" }}>
                  {label}
                </p>
                <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))", lineHeight: "1.4" }}>
                  {description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "12px" }}>
        {saved && (
          <span style={{ fontSize: "var(--text-xs)", color: "rgb(var(--brand-success))", fontWeight: "var(--fw-semibold)" }}>
            ✅ Settings saved
          </span>
        )}
        <button type="submit" style={{
          padding: "9px 20px", borderRadius: "10px", border: "none",
          background: "rgb(var(--brand-primary))", color: "rgb(var(--brand-white))",
          fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
          cursor: "pointer", fontFamily: "inherit",
        }}>
          Save Settings
        </button>
      </div>
    </form>
  );
}

// ─── End-of-season wizard ─────────────────────────────────────────────────────

function EndOfSeasonWizard({
  currentSeason, pastSeasons, settings, members, payments,
  onComplete, onClose,
}: {
  currentSeason: Season;
  pastSeasons:   Season[];
  settings:      ClubSettings;
  members:       Member[];
  payments:      PaymentRequest[];
  onComplete:    (archived: Season, next: Season) => void;
  onClose:       () => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 3 — new season form state
  const suggested = suggestNextSeason(currentSeason, settings);
  const [newLabel,    setNewLabel]    = useState(suggested.label);
  const [newType,     setNewType]     = useState<SeasonType>(currentSeason.type);
  const [newStart,    setNewStart]    = useState(suggested.startsAt);
  const [newEnd,      setNewEnd]      = useState(suggested.endsAt);

  // Season stats
  const activeMembers  = members.filter((m) => m.status === "active");
  const unpaidMembers  = members.filter((m) => m.status === "unpaid");
  const lapsedMembers  = members.filter((m) => m.status === "lapsed");
  const paidPayments   = payments.filter((p) => p.status === "paid");
  const totalRevenue   = paidPayments.reduce((s, p) => s + p.amount, 0);

  const commsCount = settings.autoGenerateSeasonComms
    ? unpaidMembers.length + lapsedMembers.length
    : 0;

  function handleComplete() {
    // Archive current season
    const archived: Season = {
      ...currentSeason,
      current:  false,
      archived: true,
      archivedStats: {
        totalMembers:  members.length,
        activeMembers: activeMembers.length,
        paidMembers:   members.filter((m) => m.paidAt).length,
        totalRevenue,
        eventsHeld:    0, // would come from events in real app
      },
    };
    // New season
    const next: Season = {
      id:       `s-${Date.now()}`,
      label:    newLabel,
      type:     newType,
      startsAt: newStart,
      endsAt:   newEnd,
      current:  true,
      archived: false,
    };
    onComplete(archived, next);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

      {/* Step indicator */}
      <div style={{ display: "flex", gap: "0", marginBottom: "8px" }}>
        {([
          { n: 1, label: "Review" },
          { n: 2, label: "Archive" },
          { n: 3, label: "New Season" },
        ] as { n: 1|2|3; label: string }[]).map(({ n, label }, i) => (
          <div key={n} style={{ display: "flex", alignItems: "center", flex: 1 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
              <div style={{
                width: "28px", height: "28px", borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "var(--text-xs)", fontWeight: "var(--fw-bold)",
                background: step > n ? "rgb(var(--brand-success))" : step === n ? "rgb(var(--brand-primary))" : "rgb(var(--brand-dark) / 0.08)",
                color: step >= n ? "white" : "rgb(var(--muted))",
              }}>
                {step > n ? "✓" : n}
              </div>
              <span style={{ fontSize: "10px", color: step === n ? "rgb(var(--brand-primary))" : "rgb(var(--muted))", fontWeight: "var(--fw-semibold)", whiteSpace: "nowrap" }}>
                {label}
              </span>
            </div>
            {i < 2 && (
              <div style={{ flex: 1, height: "2px", background: step > n ? "rgb(var(--brand-success))" : "rgb(var(--brand-dark) / 0.08)", margin: "0 4px", marginBottom: "20px" }} />
            )}
          </div>
        ))}
      </div>

      {/* ── Step 1: Review ── */}
      {step === 1 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div>
            <h3 style={{ margin: "0 0 4px", fontSize: "var(--text-lg)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
              Season Review — {currentSeason.label}
            </h3>
            <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
              {fmtDate(currentSeason.startsAt)} – {fmtDate(currentSeason.endsAt)}
            </p>
          </div>

          {/* Stats grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px" }}>
            {[
              { label: "Total Members",    value: members.length.toString(),        color: "var(--brand-primary)", icon: "👥" },
              { label: "Active",           value: activeMembers.length.toString(),  color: "var(--brand-success)", icon: "✅" },
              { label: "Unpaid",           value: unpaidMembers.length.toString(),  color: "var(--brand-warning)", icon: "⏳" },
              { label: "Lapsed",           value: lapsedMembers.length.toString(),  color: "var(--brand-danger)",  icon: "⚠️" },
              { label: "Revenue Collected",value: fmtCurrency(totalRevenue),        color: "var(--brand-success)", icon: "💰" },
              { label: "Payments Paid",    value: paidPayments.length.toString(),   color: "var(--brand-info)",    icon: "💳" },
            ].map(({ label, value, color, icon }) => (
              <div key={label} style={{
                padding: "12px", borderRadius: "12px", textAlign: "center",
                background: `rgb(${color} / 0.05)`,
                border: `1px solid rgb(${color} / 0.12)`,
              }}>
                <p style={{ margin: "0 0 2px", fontSize: "18px" }}>{icon}</p>
                <p style={{ margin: "0 0 2px", fontSize: "var(--text-lg)", fontWeight: "var(--fw-bold)", color: `rgb(${color})` }}>{value}</p>
                <p style={{ margin: 0, fontSize: "10px", color: "rgb(var(--muted))", fontWeight: "var(--fw-semibold)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</p>
              </div>
            ))}
          </div>

          {/* Warnings */}
          {unpaidMembers.length > 0 && (
            <div style={{ padding: "12px 14px", borderRadius: "10px", background: "rgb(var(--brand-warning) / 0.06)", border: "1px solid rgb(var(--brand-warning) / 0.2)", fontSize: "var(--text-sm)", color: "rgb(var(--brand-warning))" }}>
              ⚠️ <strong>{unpaidMembers.length} member{unpaidMembers.length !== 1 ? "s" : ""}</strong> still have outstanding fees:{" "}
              {unpaidMembers.map((m) => `${m.firstName} ${m.lastName}`).join(", ")}
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button onClick={() => setStep(2)} style={{
              padding: "9px 20px", borderRadius: "10px", border: "none",
              background: "rgb(var(--brand-primary))", color: "white",
              fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
              cursor: "pointer", fontFamily: "inherit",
            }}>
              Continue →
            </button>
          </div>
        </div>
      )}

      {/* ── Step 2: Archive ── */}
      {step === 2 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div>
            <h3 style={{ margin: "0 0 4px", fontSize: "var(--text-lg)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
              Archive Season
            </h3>
            <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
              Review what will happen when you close the {currentSeason.label} season.
            </p>
          </div>

          {/* What will happen */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {[
              {
                icon: "📦",
                label: `Season "${currentSeason.label}" will be archived`,
                description: "Stats snapshot saved. Season marked as closed.",
                color: "var(--brand-info)",
              },
              {
                icon: "🔄",
                label: settings.autoResetMembersOnNewSeason
                  ? `${activeMembers.length} active members will be reset to Unpaid`
                  : `${activeMembers.length} active members will stay Active`,
                description: settings.autoResetMembersOnNewSeason
                  ? "Members must re-register for the new season."
                  : "Only lapsed and inactive members are flagged.",
                color: settings.autoResetMembersOnNewSeason ? "var(--brand-warning)" : "var(--brand-success)",
              },
              ...(unpaidMembers.length > 0 ? [{
                icon: "⚠️",
                label: `${unpaidMembers.length} unpaid members will be set to Lapsed`,
                description: "They can still re-register in the new season.",
                color: "var(--brand-danger)",
              }] : []),
              ...(settings.autoGenerateSeasonComms && commsCount > 0 ? [{
                icon: "✉️",
                label: `Draft emails created for ${commsCount} members`,
                description: "Review and send from the Communications tab.",
                color: "var(--brand-primary)",
              }] : []),
            ].map(({ icon, label, description, color }) => (
              <div key={label} style={{
                display: "flex", alignItems: "flex-start", gap: "12px",
                padding: "12px 14px", borderRadius: "10px",
                background: `rgb(${color} / 0.05)`,
                border: `1px solid rgb(${color} / 0.15)`,
              }}>
                <span style={{ fontSize: "18px", lineHeight: 1, flexShrink: 0 }}>{icon}</span>
                <div>
                  <p style={{ margin: "0 0 2px", fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: `rgb(${color})` }}>
                    {label}
                  </p>
                  <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <button onClick={() => setStep(1)} style={{
              padding: "9px 18px", borderRadius: "10px", cursor: "pointer",
              fontFamily: "inherit", fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)",
              border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
              background: "transparent", color: "rgb(var(--muted))",
            }}>← Back</button>
            <button onClick={() => setStep(3)} style={{
              padding: "9px 20px", borderRadius: "10px", border: "none",
              background: "rgb(var(--brand-primary))", color: "white",
              fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
              cursor: "pointer", fontFamily: "inherit",
            }}>
              Continue →
            </button>
          </div>
        </div>
      )}

      {/* ── Step 3: New Season ── */}
      {step === 3 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div>
            <h3 style={{ margin: "0 0 4px", fontSize: "var(--text-lg)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
              Open New Season
            </h3>
            <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
              Dates have been suggested based on your season settings. Adjust if needed.
            </p>
          </div>

          <div>
            <label style={labelStyle}>Season Label</label>
            <input type="text" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} style={inputStyle} placeholder="e.g. 2025/26" />
          </div>

          <div>
            <label style={labelStyle}>Season Type</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "6px" }}>
              {(Object.entries(SEASON_TYPE_CONFIG) as [SeasonType, typeof SEASON_TYPE_CONFIG[SeasonType]][]).map(([type, { label, icon }]) => (
                <button key={type} type="button" onClick={() => setNewType(type)} style={{
                  padding: "9px 12px", borderRadius: "10px", textAlign: "left",
                  border: "1px solid",
                  borderColor: newType === type ? "rgb(var(--brand-primary) / 0.3)" : "rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
                  background: newType === type ? "rgb(var(--brand-primary) / 0.06)" : "transparent",
                  cursor: "pointer", fontFamily: "inherit",
                  display: "flex", alignItems: "center", gap: "8px",
                  fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)",
                  color: newType === type ? "rgb(var(--brand-primary))" : "rgb(var(--text))",
                }}>
                  <span>{icon}</span>{label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <label style={labelStyle}>Start Date</label>
              <input type="date" value={toInputDate(newStart)} onChange={(e) => setNewStart(e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>End Date</label>
              <input type="date" value={toInputDate(newEnd)} onChange={(e) => setNewEnd(e.target.value)} style={inputStyle} />
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <button onClick={() => setStep(2)} style={{
              padding: "9px 18px", borderRadius: "10px", cursor: "pointer",
              fontFamily: "inherit", fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)",
              border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
              background: "transparent", color: "rgb(var(--muted))",
            }}>← Back</button>
            <button onClick={handleComplete} disabled={!newLabel || !newStart || !newEnd} style={{
              padding: "9px 20px", borderRadius: "10px", border: "none",
              background: "rgb(var(--brand-success))", color: "white",
              fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
              cursor: "pointer", fontFamily: "inherit",
              display: "flex", alignItems: "center", gap: "8px",
            }}>
              🎉 Open {newLabel} Season
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

type View = "overview" | "settings";

export function SeasonManager({
  currentSeason, pastSeasons, settings, members, payments,
  onSettingsChange, onSeasonChange,
}: Props) {
  const [view, setView] = useState<View>("overview");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const wizardModal = useModal();

  function handleSeasonComplete(archived: Season, next: Season) {
    onSeasonChange(next, [archived, ...pastSeasons]);
    wizardModal.close();
    setSuccessMsg(`Season ${archived.label} archived. ${next.label} is now open.`);
    setTimeout(() => setSuccessMsg(null), 5000);
  }

  const daysLeft = Math.ceil((new Date(currentSeason.endsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <>
      {/* Tab bar */}
      <div style={{ display: "flex", gap: "4px", marginBottom: "28px", borderBottom: "1px solid rgb(var(--divider) / var(--divider-opacity))" }}>
        {([
          { id: "overview", label: "📅 Overview" },
          { id: "settings", label: "⚙️ Settings"  },
        ] as { id: View; label: string }[]).map(({ id, label }) => (
          <button key={id} onClick={() => setView(id)} style={{
            padding: "9px 18px", borderRadius: "8px 8px 0 0", border: "none",
            background: "transparent", cursor: "pointer", fontFamily: "inherit",
            fontSize: "var(--text-sm)",
            fontWeight: view === id ? "var(--fw-semibold)" : "var(--fw-medium)",
            color: view === id ? "rgb(var(--brand-primary))" : "rgb(var(--muted))",
            borderBottom: view === id ? "2px solid rgb(var(--brand-primary))" : "2px solid transparent",
            marginBottom: "-1px",
          }}>
            {label}
          </button>
        ))}
      </div>

      {/* Success banner */}
      {successMsg && (
        <div style={{
          padding: "12px 16px", borderRadius: "10px", marginBottom: "20px",
          background: "rgb(var(--brand-success) / 0.08)",
          border: "1px solid rgb(var(--brand-success) / 0.2)",
          fontSize: "var(--text-sm)", color: "rgb(var(--brand-success))",
          fontWeight: "var(--fw-semibold)",
        }}>
          🎉 {successMsg}
        </div>
      )}

      {/* ── Overview tab ── */}
      {view === "overview" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>

          {/* Current season card */}
          <div style={{
            padding: "20px 24px", borderRadius: "16px",
            background: "rgb(var(--brand-primary) / 0.05)",
            border: "2px solid rgb(var(--brand-primary) / 0.15)",
          }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "16px", flexWrap: "wrap" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                  <span style={{ fontSize: "10px", fontWeight: "var(--fw-bold)", color: "rgb(var(--brand-primary))", background: "rgb(var(--brand-primary) / 0.1)", border: "1px solid rgb(var(--brand-primary) / 0.2)", borderRadius: "9999px", padding: "2px 8px", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                    Current
                  </span>
                </div>
                <h3 style={{ margin: "0 0 4px", fontSize: "var(--text-2xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))", letterSpacing: "-0.02em" }}>
                  {currentSeason.label}
                </h3>
                <p style={{ margin: "0 0 4px", fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
                  {fmtDate(currentSeason.startsAt)} – {fmtDate(currentSeason.endsAt)}
                </p>
                <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                  {SEASON_TYPE_CONFIG[currentSeason.type].icon} {SEASON_TYPE_CONFIG[currentSeason.type].label}
                </p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ margin: "0 0 2px", fontSize: "var(--text-3xl)", fontWeight: "var(--fw-bold)", color: daysLeft < 30 ? "rgb(var(--brand-warning))" : "rgb(var(--brand-primary))", lineHeight: 1 }}>
                  {daysLeft > 0 ? daysLeft : 0}
                </p>
                <p style={{ margin: "0 0 12px", fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                  {daysLeft > 0 ? "days remaining" : "season ended"}
                </p>
                <button onClick={() => wizardModal.open()} style={{
                  padding: "9px 16px", borderRadius: "10px", border: "none",
                  background: "rgb(var(--brand-warning))", color: "white",
                  fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
                  cursor: "pointer", fontFamily: "inherit",
                  display: "flex", alignItems: "center", gap: "6px",
                }}>
                  ⏭ End Season & Open Next
                </button>
              </div>
            </div>

            {/* Quick stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: "10px", marginTop: "20px", paddingTop: "20px", borderTop: "1px solid rgb(var(--brand-primary) / 0.1)" }}>
              {[
                { label: "Members",  value: members.length,                                         color: "var(--brand-primary)" },
                { label: "Active",   value: members.filter((m) => m.status === "active").length,    color: "var(--brand-success)" },
                { label: "Unpaid",   value: members.filter((m) => m.status === "unpaid").length,    color: "var(--brand-warning)" },
                { label: "Revenue",  value: fmtCurrency(payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0)), color: "var(--brand-success)" },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ textAlign: "center" }}>
                  <p style={{ margin: "0 0 2px", fontSize: "var(--text-lg)", fontWeight: "var(--fw-bold)", color: `rgb(${color})` }}>{value}</p>
                  <p style={{ margin: 0, fontSize: "10px", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.04em", fontWeight: "var(--fw-semibold)" }}>{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Season history */}
          {pastSeasons.length > 0 && (
            <div>
              <p style={{ margin: "0 0 12px", fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Season History
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {pastSeasons.map((s) => (
                  <div key={s.id} style={{
                    padding: "14px 16px", borderRadius: "12px",
                    background: "rgb(var(--surface))",
                    border: "1px solid rgb(var(--divider) / var(--divider-opacity))",
                    display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap",
                  }}>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ margin: "0 0 2px", fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
                        {s.label}
                      </p>
                      <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                        {fmtDate(s.startsAt)} – {fmtDate(s.endsAt)} · {SEASON_TYPE_CONFIG[s.type]?.icon} {SEASON_TYPE_CONFIG[s.type]?.label}
                      </p>
                    </div>
                    {s.archivedStats && (
                      <div style={{ display: "flex", gap: "16px", marginLeft: "auto", flexWrap: "wrap" }}>
                        {[
                          { label: "Members", value: s.archivedStats.totalMembers },
                          { label: "Active",  value: s.archivedStats.activeMembers },
                          { label: "Revenue", value: fmtCurrency(s.archivedStats.totalRevenue) },
                        ].map(({ label, value }) => (
                          <div key={label} style={{ textAlign: "center" }}>
                            <p style={{ margin: "0 0 1px", fontSize: "var(--text-sm)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>{value}</p>
                            <p style={{ margin: 0, fontSize: "10px", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    <span style={{
                      fontSize: "9px", fontWeight: "var(--fw-bold)",
                      color: "rgb(var(--muted))", background: "rgb(var(--brand-dark) / 0.06)",
                      borderRadius: "9999px", padding: "2px 8px",
                      letterSpacing: "0.06em", textTransform: "uppercase",
                    }}>
                      Archived
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Settings tab ── */}
      {view === "settings" && (
        <SettingsPanel settings={settings} onChange={onSettingsChange} />
      )}

      {/* End of season wizard modal */}
      <Modal isOpen={wizardModal.isOpen} onClose={wizardModal.close} title="End of Season Workflow">
        <EndOfSeasonWizard
          currentSeason={currentSeason}
          pastSeasons={pastSeasons}
          settings={settings}
          members={members}
          payments={payments}
          onComplete={handleSeasonComplete}
          onClose={wizardModal.close}
        />
      </Modal>
    </>
  );
}
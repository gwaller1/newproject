"use client";

/* src/components/members/MemberList.tsx */
import { useState, useMemo } from "react";
import type { Member, MemberStatus, MemberTier } from "@/types/club";
import { MemberStatusBadge, MemberTierBadge, MemberRoleBadge } from "@/components/members/MemberStatusBadge";
import { Modal } from "@/components/Modal";
import { useModal } from "@/hooks/useModal";
import { CURRENT_SEASON } from "@/data/demo";

type Props = { members: Member[] };
type SortKey = "name" | "tier" | "status" | "role" | "memberSince";

function initials(m: Member) {
  return (m.firstName[0] + m.lastName[0]).toUpperCase();
}

function fmtDate(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IE", { day: "numeric", month: "short", year: "numeric" });
}

function age(dob?: string) {
  if (!dob) return null;
  const diff = Date.now() - new Date(dob).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
}

const STATUS_ORDER: MemberStatus[] = ["active", "unpaid", "lapsed", "inactive"];
const TIER_ORDER:   MemberTier[]   = ["senior", "junior", "student", "family", "social"];

const STATUS_FILTERS: { value: MemberStatus | "all"; label: string }[] = [
  { value: "all",      label: "All"      },
  { value: "active",   label: "Active"   },
  { value: "unpaid",   label: "Unpaid"   },
  { value: "lapsed",   label: "Lapsed"   },
  { value: "inactive", label: "Inactive" },
];

// ─── Member edit form (admin) ─────────────────────────────────────────────────

type MemberRole = "member" | "coach" | "committee" | "treasurer" | "secretary" | "chairperson";

function MemberEditForm({ member, onClose }: { member: Member; onClose: () => void }) {
  const [status,       setStatus]       = useState(member.status);
  const [tier,         setTier]         = useState(member.tier);
  const [role,         setRole]         = useState<MemberRole>(member.role as MemberRole);
  const [hasMedical,   setHasMedical]   = useState(member.hasMedicalNote);
  const [phone,        setPhone]        = useState(member.phone ?? "");
  const [ecName,       setEcName]       = useState(member.emergencyContact?.name     ?? "");
  const [ecPhone,      setEcPhone]      = useState(member.emergencyContact?.phone    ?? "");
  const [ecRelation,   setEcRelation]   = useState(member.emergencyContact?.relation ?? "");
  const [loading,      setLoading]      = useState(false);
  const [saved,        setSaved]        = useState(false);

  const inputStyle = {
    width: "100%", boxSizing: "border-box" as const,
    padding: "9px 12px", borderRadius: "10px",
    border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
    background: "rgb(var(--bg))", fontSize: "var(--text-sm)",
    color: "rgb(var(--text))", outline: "none", fontFamily: "inherit",
  };
  const labelStyle = {
    display: "block" as const, marginBottom: "5px",
    fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)" as const,
    color: "rgb(var(--muted))", textTransform: "uppercase" as const, letterSpacing: "0.06em",
  };

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    // TODO: wire to backend — update member record
    await new Promise((r) => setTimeout(r, 500));
    setLoading(false);
    setSaved(true);
    setTimeout(() => { setSaved(false); onClose(); }, 1200);
  }

  if (saved) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", padding: "32px 0", textAlign: "center" }}>
        <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "rgb(var(--brand-success) / 0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "26px" }}>✅</div>
        <p style={{ margin: 0, fontSize: "var(--text-base)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>Changes saved</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* Status / tier / role */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
        {[
          { label: "Status", value: status, setter: setStatus as (v: string) => void,
            options: [["active","Active"],["unpaid","Unpaid"],["lapsed","Lapsed"],["inactive","Inactive"]] },
          { label: "Tier",   value: tier,   setter: setTier as (v: string) => void,
            options: [["senior","Senior"],["junior","Junior"],["student","Student"],["family","Family"],["social","Social"]] },
          { label: "Role",   value: role,   setter: setRole as (v: string) => void,
            options: [["member","Member"],["coach","Coach"],["committee","Committee"],["treasurer","Treasurer"],["secretary","Secretary"],["chairperson","Chairperson"]] },
        ].map(({ label, value, setter, options }) => (
          <div key={label}>
            <label style={labelStyle}>{label}</label>
            <select value={value} onChange={(e) => setter(e.target.value)}
              style={{ ...inputStyle, appearance: "none" as const }}>
              {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
        ))}
      </div>

      <div style={{ height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />

      {/* Phone */}
      <div>
        <label style={labelStyle}>Phone Number</label>
        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
          placeholder="+353 87 000 0000" style={inputStyle} />
      </div>

      {/* Emergency contact */}
      <div>
        <label style={{ ...labelStyle, marginBottom: "10px" }}>Emergency Contact</label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          <div>
            <label style={labelStyle}>Name</label>
            <input type="text" value={ecName} onChange={(e) => setEcName(e.target.value)}
              placeholder="Full name" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Relationship</label>
            <input type="text" value={ecRelation} onChange={(e) => setEcRelation(e.target.value)}
              placeholder="e.g. Parent" style={inputStyle} />
          </div>
        </div>
        <div style={{ marginTop: "10px" }}>
          <label style={labelStyle}>Phone</label>
          <input type="tel" value={ecPhone} onChange={(e) => setEcPhone(e.target.value)}
            placeholder="+353 87 000 0000" style={inputStyle} />
        </div>
      </div>

      {/* Medical note toggle */}
      <label style={{
        display: "flex", alignItems: "center", gap: "10px", cursor: "pointer",
        padding: "10px 14px", borderRadius: "10px",
        background: hasMedical ? "rgb(var(--brand-warning) / 0.06)" : "rgb(var(--brand-dark) / 0.03)",
        border: `1px solid ${hasMedical ? "rgb(var(--brand-warning) / 0.2)" : "rgb(var(--divider) / var(--divider-opacity))"}`,
      }}>
        <input type="checkbox" checked={hasMedical} onChange={(e) => setHasMedical(e.target.checked)}
          style={{ accentColor: "rgb(var(--brand-warning))", width: "16px", height: "16px" }} />
        <span style={{ fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)", color: "rgb(var(--text))" }}>
          🏥 Medical note on file
        </span>
        <span style={{ fontSize: "var(--text-xs)", color: "rgb(var(--muted))", marginLeft: "auto" }}>
          Flags this member in the list
        </span>
      </label>

      {/* Footer */}
      <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", paddingTop: "8px", borderTop: "1px solid rgb(var(--divider) / var(--divider-opacity))" }}>
        <button type="button" onClick={onClose} style={{
          padding: "9px 18px", borderRadius: "10px", cursor: "pointer", fontFamily: "inherit",
          fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)",
          border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
          background: "transparent", color: "rgb(var(--muted))",
        }}>Cancel</button>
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
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </form>
  );
}

// ─── Member detail modal ──────────────────────────────────────────────────────

function MemberDetail({ member, onClose }: { member: Member; onClose: () => void }) {
  const [tab, setTab] = useState<"view" | "edit">("view");
  const ini   = initials(member);
  const years = age(member.dateOfBirth);
  const isJunior = member.tier === "junior";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>

      {/* Tab switcher */}
      <div style={{ display: "flex", gap: "4px", marginBottom: "24px", borderBottom: "1px solid rgb(var(--divider) / var(--divider-opacity))" }}>
        {(["view", "edit"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: "9px 18px", borderRadius: "8px 8px 0 0", border: "none",
            background: "transparent", cursor: "pointer", fontFamily: "inherit",
            fontSize: "var(--text-sm)",
            fontWeight: tab === t ? "var(--fw-semibold)" : "var(--fw-medium)",
            color: tab === t ? "rgb(var(--brand-primary))" : "rgb(var(--muted))",
            borderBottom: tab === t ? "2px solid rgb(var(--brand-primary))" : "2px solid transparent",
            marginBottom: "-1px",
          }}>
            {t === "view" ? "👤 Details" : "✏️ Edit"}
          </button>
        ))}
      </div>

      {tab === "edit" && <MemberEditForm member={member} onClose={onClose} />}
      {tab === "view" && <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div style={{
          width: "56px", height: "56px", borderRadius: "14px", flexShrink: 0,
          background: "rgb(var(--brand-primary) / 0.12)",
          border: "1.5px solid rgb(var(--brand-primary) / 0.2)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "var(--text-lg)", fontWeight: "var(--fw-bold)", color: "rgb(var(--brand-primary))",
        }}>
          {ini}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ margin: "0 0 4px", fontSize: "var(--text-xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
            {member.firstName} {member.lastName}
            {years !== null && (
              <span style={{ fontSize: "var(--text-sm)", fontWeight: "var(--fw-regular)", color: "rgb(var(--muted))", marginLeft: "8px" }}>
                age {years}
              </span>
            )}
          </h3>
          <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>{member.email}</p>
          {member.phone && <p style={{ margin: "2px 0 0", fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>{member.phone}</p>}
        </div>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", justifyContent: "flex-end" }}>
          <MemberTierBadge tier={member.tier} />
          <MemberStatusBadge status={member.status} />
          <MemberRoleBadge role={member.role} />
        </div>
      </div>

      {/* Safeguarding alert for juniors */}
      {isJunior && (
        <div style={{
          padding: "12px 14px", borderRadius: "10px",
          background: "rgb(var(--brand-info) / 0.08)",
          border: "1px solid rgb(var(--brand-info) / 0.2)",
          fontSize: "var(--text-xs)", color: "rgb(var(--brand-info))",
          fontWeight: "var(--fw-semibold)",
        }}>
          ⚠️ Junior member — safeguarding protocols apply. Verify guardian consent is on file.
        </div>
      )}

      {/* Medical note alert */}
      {member.hasMedicalNote && (
        <div style={{
          padding: "12px 14px", borderRadius: "10px",
          background: "rgb(var(--brand-warning) / 0.08)",
          border: "1px solid rgb(var(--brand-warning) / 0.2)",
          fontSize: "var(--text-xs)", color: "rgb(var(--brand-warning))",
          fontWeight: "var(--fw-semibold)",
        }}>
          🏥 Medical note on file — check physical records before approving activity.
        </div>
      )}

      <div style={{ height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />

      {/* Season details */}
      <section>
        <p style={{ margin: "0 0 12px", fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em" }}>
          {CURRENT_SEASON.label} Season
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
          {[
            { label: "Registered",    value: fmtDate(member.registeredAt)         },
            { label: "Payment Date",  value: member.paidAt ? fmtDate(member.paidAt) : "⚠ Not paid" },
            { label: "Member Since",  value: fmtDate(member.memberSince)           },
            { label: "Date of Birth", value: fmtDate(member.dateOfBirth)           },
          ].map(({ label, value }) => (
            <div key={label}>
              <p style={{ margin: "0 0 2px", fontSize: "var(--text-xs)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: "var(--fw-semibold)" }}>
                {label}
              </p>
              <p style={{
                margin: 0, fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)",
                color: label === "Payment Date" && !member.paidAt ? "rgb(var(--brand-warning))" : "rgb(var(--text))",
              }}>
                {value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Emergency contact */}
      {member.emergencyContact && (
        <>
          <div style={{ height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />
          <section>
            <p style={{ margin: "0 0 12px", fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Emergency Contact
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              <div>
                <p style={{ margin: "0 0 2px", fontSize: "var(--text-xs)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: "var(--fw-semibold)" }}>Name</p>
                <p style={{ margin: 0, fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)", color: "rgb(var(--text))" }}>{member.emergencyContact.name} ({member.emergencyContact.relation})</p>
              </div>
              <div>
                <p style={{ margin: "0 0 2px", fontSize: "var(--text-xs)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: "var(--fw-semibold)" }}>Phone</p>
                <p style={{ margin: 0, fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)", color: "rgb(var(--text))" }}>{member.emergencyContact.phone}</p>
              </div>
            </div>
          </section>
        </>
      )}

      <div style={{ height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />

      {/* Actions */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
        {[
          { label: "Send Email",          color: "var(--brand-primary)"  },
          { label: "Mark as Paid",        color: "var(--brand-success)", hide: !!member.paidAt },
          { label: "Re-register Season",  color: "var(--brand-info)",    hide: member.status === "active" || member.status === "unpaid" },
          { label: "Set Inactive",        color: "var(--brand-accent2)", hide: member.status === "inactive" },
        ].filter((a) => !a.hide).map(({ label, color }) => (
          <button key={label} style={{
            padding: "8px 14px", borderRadius: "10px",
            border: `1px solid rgb(${color} / 0.25)`,
            background: `rgb(${color} / 0.08)`,
            color: `rgb(${color})`,
            fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
            cursor: "pointer", fontFamily: "inherit",
          }}>
            {label}
          </button>
        ))}
      </div>
    </div>}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function MemberList({ members }: Props) {
  const [search,       setSearch]       = useState("");
  const [statusFilter, setStatusFilter] = useState<MemberStatus | "all">("all");
  const [sortKey,      setSortKey]      = useState<SortKey>("name");
  const [sortAsc,      setSortAsc]      = useState(true);

  const { isOpen, data, open, close } = useModal<Member>();

  const filtered = useMemo(() => {
    let list = [...members];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((m) =>
        `${m.firstName} ${m.lastName}`.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== "all") list = list.filter((m) => m.status === statusFilter);
    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name")        cmp = `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
      if (sortKey === "tier")        cmp = TIER_ORDER.indexOf(a.tier)     - TIER_ORDER.indexOf(b.tier);
      if (sortKey === "status")      cmp = STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
      if (sortKey === "role")        cmp = a.role.localeCompare(b.role);
      if (sortKey === "memberSince") cmp = a.memberSince.localeCompare(b.memberSince);
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [members, search, statusFilter, sortKey, sortAsc]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortAsc((v) => !v);
    else { setSortKey(key); setSortAsc(true); }
  }

  const SortIcon = ({ col }: { col: SortKey }) => (
    <span style={{ opacity: sortKey === col ? 1 : 0.3, fontSize: "10px", marginLeft: "4px" }}>
      {sortKey === col ? (sortAsc ? "↑" : "↓") : "↕"}
    </span>
  );

  const counts = useMemo(() => ({
    total:    members.length,
    active:   members.filter((m) => m.status === "active").length,
    unpaid:   members.filter((m) => m.status === "unpaid").length,
    lapsed:   members.filter((m) => m.status === "lapsed").length,
    juniors:  members.filter((m) => m.tier   === "junior").length,
  }), [members]);

  return (
    <>
      {/* Season banner */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "10px 14px", borderRadius: "10px", marginBottom: "20px",
        background: "rgb(var(--brand-primary) / 0.06)",
        border: "1px solid rgb(var(--brand-primary) / 0.12)",
      }}>
        <span style={{ fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--brand-primary))" }}>
          ● Current Season: {CURRENT_SEASON.label}
        </span>
        <span style={{ fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
          {fmtDate(CURRENT_SEASON.startsAt)} – {fmtDate(CURRENT_SEASON.endsAt)}
        </span>
      </div>

      {/* Summary pills */}
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "20px" }}>
        {[
          { label: "Total",    value: counts.total,   color: "var(--brand-primary)"  },
          { label: "Active",   value: counts.active,  color: "var(--brand-success)"  },
          { label: "Unpaid",   value: counts.unpaid,  color: "var(--brand-warning)"  },
          { label: "Lapsed",   value: counts.lapsed,  color: "var(--brand-danger)"   },
          { label: "Juniors",  value: counts.juniors, color: "var(--brand-info)"     },
        ].map(({ label, value, color }) => (
          <div key={label} style={{
            display: "flex", alignItems: "center", gap: "8px",
            padding: "8px 14px", borderRadius: "10px",
            background: `rgb(${color} / 0.08)`,
            border: `1px solid rgb(${color} / 0.15)`,
          }}>
            <span style={{ fontSize: "var(--text-lg)", fontWeight: "var(--fw-bold)", color: `rgb(${color})`, fontVariantNumeric: "tabular-nums" }}>
              {value}
            </span>
            <span style={{ fontSize: "var(--text-xs)", color: `rgb(${color})`, fontWeight: "var(--fw-semibold)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "16px", alignItems: "center" }}>
        <input
          type="search" placeholder="Search name or email…"
          value={search} onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: "1 1 200px", minWidth: "160px", padding: "8px 12px", borderRadius: "10px",
            border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
            background: "rgb(var(--bg))", fontSize: "var(--text-sm)", color: "rgb(var(--text))",
            outline: "none", fontFamily: "inherit",
          }}
        />
        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
          {STATUS_FILTERS.map(({ value, label }) => (
            <button key={value} onClick={() => setStatusFilter(value)} style={{
              padding: "7px 12px", borderRadius: "8px",
              border: "1px solid",
              borderColor: statusFilter === value ? "rgb(var(--brand-primary) / 0.2)" : "transparent",
              background: statusFilter === value ? "rgb(var(--brand-primary) / 0.1)" : "rgb(var(--brand-dark) / 0.04)",
              color: statusFilter === value ? "rgb(var(--brand-primary))" : "rgb(var(--muted))",
              fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
              cursor: "pointer", fontFamily: "inherit",
            }}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ width: "100%", overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "var(--text-sm)" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid rgb(var(--divider) / var(--divider-opacity))" }}>
              {([
                { key: "name",        label: "Member"       },
                { key: "tier",        label: "Tier"         },
                { key: "status",      label: "Status"       },
                { key: "role",        label: "Role"         },
                { key: "memberSince", label: "Member Since" },
              ] as { key: SortKey; label: string }[]).map(({ key, label }) => (
                <th key={key} onClick={() => toggleSort(key)} style={{
                  textAlign: "left", padding: "10px 12px",
                  fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
                  color: "rgb(var(--muted))", textTransform: "uppercase",
                  letterSpacing: "0.06em", cursor: "pointer", whiteSpace: "nowrap", userSelect: "none",
                }}>
                  {label}<SortIcon col={key} />
                </th>
              ))}
              {/* Flags column — no sort */}
              <th style={{ padding: "10px 12px", fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Flags
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: "32px", textAlign: "center", color: "rgb(var(--muted))", fontSize: "var(--text-sm)" }}>
                  No members match your search.
                </td>
              </tr>
            ) : filtered.map((m) => (
              <tr
                key={m.id}
                onClick={() => open(m)}
                className="table-row-hover"
                style={{ borderBottom: "1px solid rgb(var(--divider) / var(--divider-opacity))", cursor: "pointer" }}
              >
                <td style={{ padding: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{
                      width: "32px", height: "32px", borderRadius: "8px", flexShrink: 0,
                      background: "rgb(var(--brand-primary) / 0.1)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "11px", fontWeight: "var(--fw-bold)", color: "rgb(var(--brand-primary))",
                    }}>
                      {initials(m)}
                    </div>
                    <div>
                      <div style={{ fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
                        {m.firstName} {m.lastName}
                      </div>
                      <div style={{ fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>{m.email}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: "12px" }}><MemberTierBadge tier={m.tier} /></td>
                <td style={{ padding: "12px" }}><MemberStatusBadge status={m.status} /></td>
                <td style={{ padding: "12px" }}><MemberRoleBadge role={m.role} /></td>
                <td style={{ padding: "12px", color: "rgb(var(--muted))", whiteSpace: "nowrap" }}>{fmtDate(m.memberSince)}</td>
                <td style={{ padding: "12px" }}>
                  <div style={{ display: "flex", gap: "4px" }}>
                    {m.hasMedicalNote && (
                      <span title="Medical note on file" style={{ fontSize: "14px" }}>🏥</span>
                    )}
                    {m.tier === "junior" && (
                      <span title="Junior — safeguarding applies" style={{ fontSize: "14px" }}>⚠️</span>
                    )}
                    {!m.paidAt && m.status !== "lapsed" && m.status !== "inactive" && (
                      <span title="Payment outstanding" style={{ fontSize: "14px" }}>💳</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p style={{ marginTop: "12px", fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
        Showing {filtered.length} of {members.length} members · Click any row for full detail
      </p>

      {data && (
        <Modal isOpen={isOpen} onClose={close} title={`${data.firstName} ${data.lastName}`}>
          <MemberDetail member={data} onClose={close} />
        </Modal>
      )}
    </>
  );
}
/* src/components/members/MemberStatusBadge.tsx */
import type { MemberStatus, MemberTier, MemberRole } from "@/types/club";

const statusConfig: Record<MemberStatus, { label: string; color: string }> = {
  active:   { label: "Active",   color: "var(--brand-success)" },
  unpaid:   { label: "Unpaid",   color: "var(--brand-warning)" },
  lapsed:   { label: "Lapsed",   color: "var(--brand-danger)"  },
  inactive: { label: "Inactive", color: "var(--brand-accent2)" },
};

const tierConfig: Record<MemberTier, { label: string; color: string }> = {
  senior:  { label: "Senior",  color: "var(--brand-primary)"   },
  junior:  { label: "Junior",  color: "var(--brand-info)"      },
  student: { label: "Student", color: "var(--brand-secondary)" },
  family:  { label: "Family",  color: "var(--brand-accent1)"   },
  social:  { label: "Social",  color: "var(--brand-accent3)"   },
};

const roleConfig: Record<MemberRole, { label: string } | null> = {
  member:      null, // don't show a badge for plain members
  coach:       { label: "Coach"       },
  committee:   { label: "Committee"   },
  treasurer:   { label: "Treasurer"   },
  secretary:   { label: "Secretary"   },
  chairperson: { label: "Chairperson" },
};

export function MemberStatusBadge({ status }: { status: MemberStatus }) {
  const { label, color } = statusConfig[status];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "4px",
      fontSize: "10px", fontWeight: "var(--fw-semibold)",
      color: `rgb(${color})`, background: `rgb(${color} / 0.1)`,
      border: `1px solid rgb(${color} / 0.2)`,
      borderRadius: "9999px", padding: "3px 8px",
      letterSpacing: "0.04em", textTransform: "uppercase" as const, whiteSpace: "nowrap",
    }}>
      <span style={{ width: "5px", height: "5px", borderRadius: "9999px", background: `rgb(${color})`, flexShrink: 0 }} />
      {label}
    </span>
  );
}

export function MemberTierBadge({ tier }: { tier: MemberTier }) {
  const { label, color } = tierConfig[tier];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center",
      fontSize: "10px", fontWeight: "var(--fw-semibold)",
      color: `rgb(${color})`, background: `rgb(${color} / 0.08)`,
      border: `1px solid rgb(${color} / 0.15)`,
      borderRadius: "6px", padding: "3px 8px",
      letterSpacing: "0.03em", textTransform: "uppercase" as const, whiteSpace: "nowrap",
    }}>
      {label}
    </span>
  );
}

export function MemberRoleBadge({ role }: { role: MemberRole }) {
  const cfg = roleConfig[role];
  if (!cfg) return null;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center",
      fontSize: "10px", fontWeight: "var(--fw-semibold)",
      color: "rgb(var(--muted))",
      background: "rgb(var(--brand-dark) / 0.05)",
      border: "1px solid rgb(var(--brand-dark) / 0.1)",
      borderRadius: "6px", padding: "3px 8px",
      letterSpacing: "0.03em", textTransform: "uppercase" as const, whiteSpace: "nowrap",
    }}>
      {cfg.label}
    </span>
  );
}
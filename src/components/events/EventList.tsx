"use client";

/* src/components/events/EventList.tsx */
import { useState, useMemo } from "react";
import type { ClubEvent, EventStatus, EventRegistration, Member } from "@/types/club";
import { Modal } from "@/components/Modal";
import { useModal } from "@/hooks/useModal";
import { EventForm } from "@/components/events/EventForm";

type Props = {
  events:        ClubEvent[];
  registrations: EventRegistration[];
  members:       Member[];
};

const statusConfig: Record<EventStatus, { label: string; color: string }> = {
  draft:     { label: "Draft",     color: "var(--brand-accent2)" },
  active:    { label: "Active",    color: "var(--brand-success)" },
  cancelled: { label: "Cancelled", color: "var(--brand-danger)"  },
  completed: { label: "Completed", color: "var(--brand-info)"    },
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IE", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });
}
function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-IE", { hour: "2-digit", minute: "2-digit" });
}
function fmtDateTime(iso: string) {
  return new Date(iso).toLocaleDateString("en-IE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}
function fmtPrice(cents: number, currency: string) {
  if (cents === 0) return "Free";
  return new Intl.NumberFormat("en-IE", { style: "currency", currency }).format(cents / 100);
}

function EventStatusBadge({ status }: { status: EventStatus }) {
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

function SlotBar({ booked, total }: { booked: number; total: number }) {
  const pct   = total > 0 ? (booked / total) * 100 : 0;
  const full  = pct >= 100;
  const color = full ? "var(--brand-danger)" : pct > 75 ? "var(--brand-warning)" : "var(--brand-success)";
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
        <span style={{ fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
          {full ? "Fully booked" : `${booked} / ${total} places filled`}
        </span>
        <span style={{ fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: `rgb(${color})` }}>
          {Math.round(pct)}%
        </span>
      </div>
      <div style={{ height: "4px", borderRadius: "9999px", background: "rgb(var(--brand-dark) / 0.08)" }}>
        <div style={{
          height: "100%", borderRadius: "9999px",
          width: `${Math.min(pct, 100)}%`,
          background: `rgb(${color})`,
          transition: "width 0.4s cubic-bezier(0.4,0,0.2,1)",
        }} />
      </div>
    </div>
  );
}

// ─── Registrations tab ────────────────────────────────────────────────────────

function RegistrationsTab({
  event, registrations, members,
}: {
  event:         ClubEvent;
  registrations: EventRegistration[];
  members:       Member[];
}) {
  const [search,    setSearch]    = useState("");
  const [addingId,  setAddingId]  = useState<string | null>(null);
  const [regs,      setRegs]      = useState(registrations);

  const confirmed   = regs.filter((r) => r.status === "confirmed");
  const waitlisted  = regs.filter((r) => r.status === "waitlisted");
  const cancelled   = regs.filter((r) => r.status === "cancelled");
  const spotsLeft   = event.totalSlots - confirmed.length;

  // Members not yet registered
  const registeredIds = new Set(regs.filter((r) => r.status !== "cancelled").map((r) => r.memberId));
  const unregistered  = members.filter((m) => !registeredIds.has(m.id));

  const filtered = useMemo(() => {
    if (!search.trim()) return regs.filter((r) => r.status !== "cancelled");
    const q = search.toLowerCase();
    return regs.filter((r) => {
      if (r.status === "cancelled") return false;
      const m = members.find((m) => m.id === r.memberId);
      return m && `${m.firstName} ${m.lastName}`.toLowerCase().includes(q);
    });
  }, [regs, search, members]);

  function cancelReg(id: string) {
    setRegs((prev) => prev.map((r) => r.id === id ? { ...r, status: "cancelled" as const } : r));
  }

  function addMember(memberId: string) {
    const newReg: EventRegistration = {
      id:           `r-admin-${Date.now()}`,
      eventId:      event.id,
      memberId,
      status:       "confirmed",
      registeredAt: new Date().toISOString(),
      addedByAdmin: true,
    };
    setRegs((prev) => [...prev, newReg]);
    setAddingId(null);
  }

  const regStatusConfig = {
    confirmed:  { label: "Confirmed",  color: "var(--brand-success)" },
    waitlisted: { label: "Waitlisted", color: "var(--brand-warning)" },
    cancelled:  { label: "Cancelled",  color: "var(--brand-danger)"  },
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

      {/* Summary stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px" }}>
        {[
          { label: "Confirmed",  value: confirmed.length,  color: "var(--brand-success)" },
          { label: "Waitlisted", value: waitlisted.length, color: "var(--brand-warning)" },
          { label: "Cancelled",  value: cancelled.length,  color: "var(--brand-danger)"  },
          { label: "Spots Left", value: Math.max(0, spotsLeft), color: spotsLeft <= 0 ? "var(--brand-danger)" : "var(--brand-info)" },
        ].map(({ label, value, color }) => (
          <div key={label} style={{
            padding: "10px 12px", borderRadius: "12px", textAlign: "center",
            background: `rgb(${color} / 0.06)`,
            border: `1px solid rgb(${color} / 0.12)`,
          }}>
            <p style={{ margin: "0 0 2px", fontSize: "var(--text-xl)", fontWeight: "var(--fw-bold)", color: `rgb(${color})` }}>
              {value}
            </p>
            <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
        <input
          type="search"
          placeholder="Search registrants…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: 1, padding: "8px 12px", borderRadius: "10px",
            border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
            background: "rgb(var(--bg))", fontSize: "var(--text-sm)",
            color: "rgb(var(--text))", outline: "none", fontFamily: "inherit",
          }}
        />
        <button
          onClick={() => setAddingId("open")}
          style={{
            padding: "8px 14px", borderRadius: "10px", border: "none",
            background: "rgb(var(--brand-primary))", color: "rgb(var(--brand-white))",
            fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
            cursor: "pointer", fontFamily: "inherit",
            display: "flex", alignItems: "center", gap: "6px", whiteSpace: "nowrap",
          }}
        >
          + Add Member
        </button>
      </div>

      {/* Add member dropdown */}
      {addingId === "open" && (
        <div style={{
          borderRadius: "12px", overflow: "hidden",
          border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
          background: "rgb(var(--bg))",
        }}>
          <div style={{ padding: "10px 14px", borderBottom: "1px solid rgb(var(--divider) / var(--divider-opacity))", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Add Member to Event
            </span>
            <button onClick={() => setAddingId(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "rgb(var(--muted))", fontSize: "16px" }}>✕</button>
          </div>
          <div style={{ maxHeight: "180px", overflowY: "auto" }}>
            {unregistered.length === 0 ? (
              <p style={{ padding: "16px", margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
                All members are already registered.
              </p>
            ) : unregistered.map((m, i) => (
              <button
                key={m.id}
                onClick={() => addMember(m.id)}
                style={{
                  width: "100%", display: "flex", alignItems: "center", gap: "10px",
                  padding: "9px 14px", border: "none", background: "none",
                  cursor: "pointer", fontFamily: "inherit", textAlign: "left",
                  borderBottom: i < unregistered.length - 1 ? "1px solid rgb(var(--divider) / var(--divider-opacity))" : "none",
                }}
              >
                <div style={{
                  width: "28px", height: "28px", borderRadius: "7px", flexShrink: 0,
                  background: "rgb(var(--brand-primary) / 0.1)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "10px", fontWeight: "var(--fw-bold)", color: "rgb(var(--brand-primary))",
                }}>
                  {m.firstName[0]}{m.lastName[0]}
                </div>
                <span style={{ fontSize: "var(--text-sm)", color: "rgb(var(--text))", fontWeight: "var(--fw-medium)" }}>
                  {m.firstName} {m.lastName}
                </span>
                <span style={{ marginLeft: "auto", fontSize: "var(--text-xs)", color: "rgb(var(--muted))", textTransform: "capitalize" }}>
                  {m.tier}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Registrant list */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        {filtered.length === 0 ? (
          <p style={{ fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
            {search ? "No registrants match your search." : "No registrations yet."}
          </p>
        ) : filtered.map((reg) => {
          const member = members.find((m) => m.id === reg.memberId);
          if (!member) return null;
          const { label, color } = regStatusConfig[reg.status];
          return (
            <div key={reg.id} style={{
              display: "flex", alignItems: "center", gap: "12px",
              padding: "10px 14px", borderRadius: "10px",
              background: "rgb(var(--surface))",
              border: "1px solid rgb(var(--divider) / var(--divider-opacity))",
            }}>
              {/* Avatar */}
              <div style={{
                width: "32px", height: "32px", borderRadius: "8px", flexShrink: 0,
                background: "rgb(var(--brand-primary) / 0.1)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "11px", fontWeight: "var(--fw-bold)", color: "rgb(var(--brand-primary))",
              }}>
                {member.firstName[0]}{member.lastName[0]}
              </div>

              {/* Name + meta */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: "0 0 1px", fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
                  {member.firstName} {member.lastName}
                  {reg.addedByAdmin && (
                    <span style={{ marginLeft: "6px", fontSize: "10px", color: "rgb(var(--muted))", fontWeight: "normal" }}>
                      (added by admin)
                    </span>
                  )}
                </p>
                <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                  Registered {fmtDateTime(reg.registeredAt)}
                  {reg.notes && <span style={{ marginLeft: "8px", color: "rgb(var(--brand-warning))" }}>· 📝 {reg.notes}</span>}
                </p>
              </div>

              {/* Status badge */}
              <span style={{
                fontSize: "10px", fontWeight: "var(--fw-semibold)",
                color: `rgb(${color})`, background: `rgb(${color} / 0.1)`,
                border: `1px solid rgb(${color} / 0.2)`,
                borderRadius: "9999px", padding: "2px 8px",
                letterSpacing: "0.04em", textTransform: "uppercase", whiteSpace: "nowrap",
              }}>
                {label}
              </span>

              {/* Remove button */}
              {reg.status !== "cancelled" && (
                <button
                  onClick={() => cancelReg(reg.id)}
                  title="Remove registration"
                  style={{
                    flexShrink: 0, width: "26px", height: "26px",
                    borderRadius: "7px", border: "none",
                    background: "rgb(var(--brand-danger) / 0.08)",
                    color: "rgb(var(--brand-danger))",
                    cursor: "pointer", fontFamily: "inherit",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "13px",
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Export hint */}
      <button style={{
        alignSelf: "flex-start",
        padding: "7px 14px", borderRadius: "8px",
        border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
        background: "transparent", color: "rgb(var(--muted))",
        fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
        cursor: "pointer", fontFamily: "inherit",
        display: "flex", alignItems: "center", gap: "6px",
      }}>
        ⬇ Export CSV
      </button>
    </div>
  );
}

// ─── Event detail modal ───────────────────────────────────────────────────────

function EventDetail({
  event, registrations, members,
}: {
  event:         ClubEvent;
  registrations: EventRegistration[];
  members:       Member[];
}) {
  const [tab, setTab] = useState<"details" | "registrations">("details");
  const eventRegs = registrations.filter((r) => r.eventId === event.id);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>

      {/* Tab bar */}
      <div style={{
        display: "flex", gap: "4px", marginBottom: "24px",
        borderBottom: "1px solid rgb(var(--divider) / var(--divider-opacity))",
      }}>
        {([
          { id: "details",       label: "📋 Details"       },
          { id: "registrations", label: `👥 Registrations (${eventRegs.filter(r => r.status !== "cancelled").length})` },
        ] as const).map(({ id, label }) => (
          <button key={id} onClick={() => setTab(id)} style={{
            padding: "9px 18px", borderRadius: "8px 8px 0 0", border: "none",
            background: "transparent", cursor: "pointer", fontFamily: "inherit",
            fontSize: "var(--text-sm)",
            fontWeight: tab === id ? "var(--fw-semibold)" : "var(--fw-medium)",
            color: tab === id ? "rgb(var(--brand-primary))" : "rgb(var(--muted))",
            borderBottom: tab === id ? "2px solid rgb(var(--brand-primary))" : "2px solid transparent",
            marginBottom: "-1px",
          }}>
            {label}
          </button>
        ))}
      </div>

      {/* Details tab — original layout */}
      {tab === "details" && (
        <div style={{ display: "flex", flexDirection: "column" }}>
          {event.imageUrl && (
            <div style={{ margin: "-24px -24px 0", height: "220px", overflow: "hidden", position: "relative", flexShrink: 0 }}>
              <img src={event.imageUrl} alt={event.title}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgb(var(--brand-dark) / 0.55) 0%, transparent 55%)" }} />
              <div style={{ position: "absolute", bottom: "14px", right: "14px" }}>
                <EventStatusBadge status={event.status} />
              </div>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "20px", paddingTop: event.imageUrl ? "20px" : "0" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px" }}>
              <div>
                <h3 style={{ margin: "0 0 6px", fontSize: "var(--text-xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
                  {event.title}
                </h3>
                <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))", lineHeight: "var(--lh-normal)" }}>
                  {event.description}
                </p>
              </div>
              {!event.imageUrl && <EventStatusBadge status={event.status} />}
            </div>

            <div style={{ height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              {[
                { label: "Date",         value: fmtDate(event.startsAt) },
                { label: "Time",         value: `${fmtTime(event.startsAt)} – ${fmtTime(event.endsAt)}` },
                { label: "Location",     value: event.location },
                { label: "Total Places", value: event.totalSlots.toString() },
                { label: "Member Price", value: fmtPrice(event.priceMember,    event.currency) },
                { label: "Guest Price",  value: fmtPrice(event.priceNonMember, event.currency) },
                ...(event.tags?.length ? [{ label: "Tags", value: event.tags.join(", ") }] : []),
              ].map(({ label, value }) => (
                <div key={label}>
                  <p style={{ margin: "0 0 2px", fontSize: "var(--text-xs)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: "var(--fw-semibold)" }}>
                    {label}
                  </p>
                  <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--text))", fontWeight: "var(--fw-medium)" }}>
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <SlotBar booked={event.bookedSlots} total={event.totalSlots} />

            <div style={{ height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {[
                { label: "Edit Event",      color: "var(--brand-primary)"  },
                { label: "Email Attendees", color: "var(--brand-info)"     },
                { label: event.status === "active" ? "Revert to Draft" : "Publish Event",
                  color: event.status === "active" ? "var(--brand-accent2)" : "var(--brand-success)" },
                { label: "Cancel Event", color: "var(--brand-danger)", hide: event.status === "cancelled" },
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
          </div>
        </div>
      )}

      {/* Registrations tab */}
      {tab === "registrations" && (
        <RegistrationsTab event={event} registrations={eventRegs} members={members} />
      )}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function EventList({ events, registrations, members }: Props) {
  const [filter, setFilter] = useState<EventStatus | "all">("all");
  const detailModal = useModal<ClubEvent>();
  const createModal = useModal();

  const filtered = events.filter((e) => filter === "all" || e.status === filter);

  return (
    <>
      {/* Toolbar */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        marginBottom: "20px", gap: "12px", flexWrap: "wrap",
      }}>
        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
          {(["all", "active", "draft", "completed", "cancelled"] as const).map((s) => (
            <button key={s} onClick={() => setFilter(s)} style={{
              padding: "7px 12px", borderRadius: "8px", border: "1px solid",
              borderColor: filter === s ? "rgb(var(--brand-primary) / 0.2)" : "transparent",
              background:  filter === s ? "rgb(var(--brand-primary) / 0.1)" : "rgb(var(--brand-dark) / 0.04)",
              color:       filter === s ? "rgb(var(--brand-primary))"        : "rgb(var(--muted))",
              fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
              cursor: "pointer", fontFamily: "inherit", textTransform: "capitalize",
            }}>
              {s === "all" ? "All Events" : s}
            </button>
          ))}
        </div>

        <button onClick={() => createModal.open()} style={{
          padding: "8px 16px", borderRadius: "10px", border: "none",
          background: "rgb(var(--brand-primary))", color: "rgb(var(--brand-white))",
          fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
          cursor: "pointer", fontFamily: "inherit",
          display: "flex", alignItems: "center", gap: "6px",
        }}>
          <span style={{ fontSize: "16px", lineHeight: 1 }}>+</span> New Event
        </button>
      </div>

      {/* Event card grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(min(300px, 100%), 1fr))",
        gap: "16px",
      }}>
        {filtered.length === 0 ? (
          <p style={{ color: "rgb(var(--muted))", fontSize: "var(--text-sm)", gridColumn: "1 / -1" }}>
            No events match this filter.
          </p>
        ) : filtered.map((event) => {
          const regCount = registrations.filter((r) => r.eventId === event.id && r.status === "confirmed").length;
          return (
            <div
              key={event.id}
              onClick={() => detailModal.open(event)}
              className="card-hover"
              style={{
                background: "rgb(var(--surface))", borderRadius: "16px",
                border: "1px solid rgb(var(--divider) / var(--divider-opacity))",
                cursor: "pointer", overflow: "hidden",
                display: "flex", flexDirection: "column",
              }}
            >
              {event.imageUrl && (
                <div style={{ height: "160px", overflow: "hidden", position: "relative", flexShrink: 0 }}>
                  <img src={event.imageUrl} alt={event.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                  <div style={{ position: "absolute", top: "10px", right: "10px" }}>
                    <EventStatusBadge status={event.status} />
                  </div>
                  {/* Registration count pill on card */}
                  {regCount > 0 && (
                    <div style={{
                      position: "absolute", bottom: "10px", left: "10px",
                      padding: "2px 8px", borderRadius: "9999px",
                      background: "rgb(0 0 0 / 0.55)", backdropFilter: "blur(4px)",
                      fontSize: "10px", fontWeight: "var(--fw-semibold)", color: "white",
                    }}>
                      👥 {regCount} registered
                    </div>
                  )}
                </div>
              )}

              <div style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "10px", flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
                  <h3 style={{ margin: 0, fontSize: "var(--text-base)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))", lineHeight: "var(--lh-snug)" }}>
                    {event.title}
                  </h3>
                  {!event.imageUrl && <EventStatusBadge status={event.status} />}
                </div>

                <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))", lineHeight: "var(--lh-normal)" }}>
                  {event.description.slice(0, 85)}{event.description.length > 85 ? "…" : ""}
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                  <span style={{ fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                    📅 {fmtDate(event.startsAt)} · {fmtTime(event.startsAt)}
                  </span>
                  <span style={{ fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                    📍 {event.location}
                  </span>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                  <span>Members: <strong style={{ color: "rgb(var(--text))" }}>{fmtPrice(event.priceMember, event.currency)}</strong></span>
                  <span>Guests: <strong style={{ color: "rgb(var(--text))" }}>{fmtPrice(event.priceNonMember, event.currency)}</strong></span>
                </div>

                <SlotBar booked={event.bookedSlots} total={event.totalSlots} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail modal */}
      {detailModal.data && (
        <Modal isOpen={detailModal.isOpen} onClose={detailModal.close} title={detailModal.data.title}>
          <EventDetail
            event={detailModal.data}
            registrations={registrations}
            members={members}
          />
        </Modal>
      )}

      {/* Create modal */}
      <Modal isOpen={createModal.isOpen} onClose={createModal.close} title="New Event">
        <EventForm onClose={createModal.close} />
      </Modal>
    </>
  );
}
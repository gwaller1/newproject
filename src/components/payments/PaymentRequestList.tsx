"use client";

/* src/components/payments/PaymentRequestList.tsx */
import { useState, useMemo } from "react";
import type { PaymentRequest, PaymentStatus, Member, PaymentBatch } from "@/types/club";
import { Modal } from "@/components/Modal";
import { useModal } from "@/hooks/useModal";
import { PaymentRequestForm } from "@/components/payments/PaymentRequestForm";

type Props = {
  requests:             PaymentRequest[];
  batches:              PaymentBatch[];
  members:              Member[];
  onAcknowledgeReview?: (requestId: string) => void;
};

const statusConfig: Record<PaymentStatus, { label: string; color: string }> = {
  pending:   { label: "Pending",   color: "var(--brand-warning)" },
  paid:      { label: "Paid",      color: "var(--brand-success)" },
  overdue:   { label: "Overdue",   color: "var(--brand-danger)"  },
  cancelled: { label: "Cancelled", color: "var(--brand-accent2)" },
};

function fmtAmount(cents: number, currency: string) {
  return new Intl.NumberFormat("en-IE", { style: "currency", currency }).format(cents / 100);
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IE", { day: "numeric", month: "short", year: "numeric" });
}

function StatusBadge({ status }: { status: PaymentStatus }) {
  const { label, color } = statusConfig[status];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "4px",
      fontSize: "10px", fontWeight: "var(--fw-semibold)",
      color: `rgb(${color})`, background: `rgb(${color} / 0.1)`,
      border: `1px solid rgb(${color} / 0.2)`,
      borderRadius: "9999px", padding: "3px 8px",
      letterSpacing: "0.04em", textTransform: "uppercase", whiteSpace: "nowrap",
    }}>
      <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: `rgb(${color})`, flexShrink: 0 }} />
      {label}
    </span>
  );
}

// ─── Batch detail modal ───────────────────────────────────────────────────────

function BatchDetail({
  batch, requests, members,
}: {
  batch: PaymentBatch;
  requests: PaymentRequest[];
  members: Member[];
}) {
  const batchRequests = requests.filter((r) => r.batchId === batch.id);
  const paid    = batchRequests.filter((r) => r.status === "paid").length;
  const pending = batchRequests.filter((r) => r.status === "pending").length;
  const overdue = batchRequests.filter((r) => r.status === "overdue").length;
  const totalCollected = batchRequests
    .filter((r) => r.status === "paid")
    .reduce((sum, r) => sum + r.amount, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Summary stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px" }}>
        {[
          { label: "Total Sent",  value: batchRequests.length.toString(),            color: "var(--brand-primary)" },
          { label: "Paid",        value: paid.toString(),                             color: "var(--brand-success)" },
          { label: "Pending",     value: pending.toString(),                          color: "var(--brand-warning)" },
          { label: "Overdue",     value: overdue.toString(),                          color: "var(--brand-danger)"  },
        ].map(({ label, value, color }) => (
          <div key={label} style={{
            padding: "12px", borderRadius: "12px",
            background: `rgb(${color} / 0.06)`,
            border: `1px solid rgb(${color} / 0.12)`,
            textAlign: "center",
          }}>
            <p style={{ margin: "0 0 2px", fontSize: "var(--text-xl)", fontWeight: "var(--fw-bold)", color: `rgb(${color})` }}>
              {value}
            </p>
            <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Collected vs total */}
      <div style={{
        padding: "14px 16px", borderRadius: "12px",
        background: "rgb(var(--brand-success) / 0.05)",
        border: "1px solid rgb(var(--brand-success) / 0.15)",
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        <span style={{ fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>Collected so far</span>
        <span style={{ fontSize: "var(--text-lg)", fontWeight: "var(--fw-bold)", color: "rgb(var(--brand-success))" }}>
          {fmtAmount(totalCollected, batch.currency)}
          <span style={{ fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)", color: "rgb(var(--muted))", marginLeft: "6px" }}>
            of {fmtAmount(batch.amount * batchRequests.length, batch.currency)}
          </span>
        </span>
      </div>

      <div style={{ height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />

      {/* Per-member breakdown */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <p style={{ margin: "0 0 8px", fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em" }}>
          Member Breakdown
        </p>
        {batchRequests.map((req) => {
          const member = members.find((m) => m.id === req.memberId);
          if (!member) return null;
          return (
            <div key={req.id} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "10px 14px", borderRadius: "10px",
              background: "rgb(var(--surface))",
              border: "1px solid rgb(var(--divider) / var(--divider-opacity))",
              gap: "12px",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                <div style={{
                  width: "30px", height: "30px", borderRadius: "8px", flexShrink: 0,
                  background: "rgb(var(--brand-primary) / 0.1)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "11px", fontWeight: "var(--fw-bold)", color: "rgb(var(--brand-primary))",
                }}>
                  {member.firstName[0]}{member.lastName[0]}
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
                    {member.firstName} {member.lastName}
                  </p>
                  {req.paidAt && (
                    <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                      Paid {fmtDate(req.paidAt)}
                    </p>
                  )}
                  {req.status !== "paid" && (
                    <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                      Due {fmtDate(req.dueDate)}
                    </p>
                  )}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
                <StatusBadge status={req.status} />
                {req.needsAdminReview && (
                  <span style={{
                    padding: "3px 7px", borderRadius: "6px",
                    background: "rgb(var(--brand-warning) / 0.12)",
                    color: "rgb(var(--brand-warning))",
                    fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
                    whiteSpace: "nowrap",
                  }}>
                    ⚠️ Review
                  </span>
                )}
                {req.status !== "paid" && req.status !== "cancelled" && (
                  <button style={{
                    padding: "5px 10px", borderRadius: "7px", border: "none",
                    background: "rgb(var(--brand-success) / 0.1)",
                    color: "rgb(var(--brand-success))",
                    fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
                    cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap",
                  }}>
                    Mark Paid
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function PaymentRequestList({ requests, batches, members, onAcknowledgeReview }: Props) {
  const [filter,      setFilter]      = useState<PaymentStatus | "all">("all");
  const detailModal = useModal<PaymentBatch>();
  const createModal = useModal();

  const reviewItems = requests.filter((r) => r.needsAdminReview);

  // Summary stats
  const stats = useMemo(() => {
    const total     = requests.length;
    const paid      = requests.filter((r) => r.status === "paid").length;
    const pending   = requests.filter((r) => r.status === "pending").length;
    const overdue   = requests.filter((r) => r.status === "overdue").length;
    const collected = requests.filter((r) => r.status === "paid").reduce((s, r) => s + r.amount, 0);
    const outstanding = requests
      .filter((r) => r.status === "pending" || r.status === "overdue")
      .reduce((s, r) => s + r.amount, 0);
    const currency = requests[0]?.currency ?? "EUR";
    return { total, paid, pending, overdue, collected, outstanding, currency };
  }, [requests]);

  // Group by batch for display
  const displayBatches = useMemo(() => {
    return batches.map((b) => {
      const batchReqs = requests.filter((r) => r.batchId === b.id);
      const matchesFilter = filter === "all" || batchReqs.some((r) => r.status === filter);
      return { batch: b, requests: batchReqs, matchesFilter };
    }).filter((b) => b.matchesFilter);
  }, [batches, requests, filter]);

  return (
    <>
      {/* ── Needs-review banner ── */}
      {reviewItems.length > 0 && (
        <div style={{
          marginBottom: "20px", padding: "16px 18px", borderRadius: "14px",
          background: "rgb(var(--brand-warning) / 0.07)",
          border: "1px solid rgb(var(--brand-warning) / 0.25)",
          display: "flex", flexDirection: "column", gap: "10px",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "18px" }}>⚠️</span>
            <p style={{ margin: 0, fontSize: "var(--text-sm)", fontWeight: "var(--fw-bold)", color: "rgb(var(--brand-warning))" }}>
              {reviewItems.length} payment request{reviewItems.length !== 1 ? "s" : ""} need{reviewItems.length === 1 ? "s" : ""} review
            </p>
            <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))", marginLeft: "2px" }}>
              — member cancelled their event registration
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {reviewItems.map((req) => {
              const member = members.find((m) => m.id === req.memberId);
              return (
                <div key={req.id} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  gap: "12px", padding: "10px 14px", borderRadius: "10px",
                  background: "rgb(var(--surface))",
                  border: "1px solid rgb(var(--divider) / var(--divider-opacity))",
                }}>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ margin: "0 0 1px", fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
                      {member ? `${member.firstName} ${member.lastName}` : req.memberId}
                    </p>
                    <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                      {req.title} · {fmtAmount(req.amount, req.currency)} · {req.reviewReason ?? "Registration cancelled"}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                    <StatusBadge status={req.status} />
                    <button
                      onClick={() => onAcknowledgeReview?.(req.id)}
                      title="Acknowledge — remove flag"
                      style={{
                        padding: "5px 10px", borderRadius: "7px", border: "none",
                        background: "rgb(var(--brand-warning) / 0.1)",
                        color: "rgb(var(--brand-warning))",
                        fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
                        cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap",
                      }}
                    >
                      Acknowledge ✓
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Summary stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "12px", marginBottom: "24px" }}>
        {[
          { label: "Total Collected", value: fmtAmount(stats.collected,   stats.currency), color: "var(--brand-success)", icon: "✅" },
          { label: "Outstanding",     value: fmtAmount(stats.outstanding, stats.currency), color: "var(--brand-warning)", icon: "⏳" },
          { label: "Paid",            value: `${stats.paid} / ${stats.total}`,             color: "var(--brand-info)",    icon: "💳" },
          { label: "Overdue",         value: stats.overdue.toString(),                     color: "var(--brand-danger)",  icon: "🔴" },
        ].map(({ label, value, color, icon }) => (
          <div key={label} style={{
            padding: "14px 16px", borderRadius: "14px",
            background: `rgb(${color} / 0.05)`,
            border: `1px solid rgb(${color} / 0.12)`,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px" }}>
              <span style={{ fontSize: "14px" }}>{icon}</span>
              <span style={{ fontSize: "var(--text-xs)", color: "rgb(var(--muted))", fontWeight: "var(--fw-semibold)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                {label}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: "var(--text-lg)", fontWeight: "var(--fw-bold)", color: `rgb(${color})` }}>
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        marginBottom: "20px", gap: "12px", flexWrap: "wrap",
      }}>
        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
          {(["all", "pending", "paid", "overdue", "cancelled"] as const).map((s) => (
            <button key={s} onClick={() => setFilter(s)} style={{
              padding: "7px 12px", borderRadius: "8px", border: "1px solid",
              borderColor: filter === s ? "rgb(var(--brand-primary) / 0.2)" : "transparent",
              background:  filter === s ? "rgb(var(--brand-primary) / 0.1)" : "rgb(var(--brand-dark) / 0.04)",
              color:       filter === s ? "rgb(var(--brand-primary))"        : "rgb(var(--muted))",
              fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
              cursor: "pointer", fontFamily: "inherit", textTransform: "capitalize",
            }}>
              {s === "all" ? "All Requests" : s}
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
          <span style={{ fontSize: "16px", lineHeight: 1 }}>+</span> New Request
        </button>
      </div>

      {/* Batch cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {displayBatches.length === 0 ? (
          <p style={{ color: "rgb(var(--muted))", fontSize: "var(--text-sm)" }}>No payment requests match this filter.</p>
        ) : displayBatches.map(({ batch, requests: bReqs }) => {
          const paidCount  = bReqs.filter((r) => r.status === "paid").length;
          const pct        = bReqs.length > 0 ? (paidCount / bReqs.length) * 100 : 0;
          const hasOverdue = bReqs.some((r) => r.status === "overdue");
          const barColor   = pct === 100 ? "var(--brand-success)" : hasOverdue ? "var(--brand-danger)" : "var(--brand-warning)";

          return (
            <div
              key={batch.id}
              onClick={() => detailModal.open(batch)}
              className="card-hover"
              style={{
                padding: "16px 20px", borderRadius: "14px", cursor: "pointer",
                background: "rgb(var(--surface))",
                border: "1px solid rgb(var(--divider) / var(--divider-opacity))",
                display: "flex", flexDirection: "column", gap: "12px",
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px" }}>
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: "0 0 3px", fontSize: "var(--text-base)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
                    {batch.title}
                  </p>
                  {batch.description && (
                    <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                      {batch.description}
                    </p>
                  )}
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <p style={{ margin: "0 0 2px", fontSize: "var(--text-lg)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
                    {fmtAmount(batch.amount, batch.currency)}
                  </p>
                  <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                    per member · Due {fmtDate(batch.dueDate)}
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
                  <span style={{ fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                    {paidCount} of {bReqs.length} paid
                    {hasOverdue && <span style={{ color: "rgb(var(--brand-danger))", marginLeft: "6px" }}>· {bReqs.filter((r) => r.status === "overdue").length} overdue</span>}
                  </span>
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: `rgb(${barColor})` }}>
                    {Math.round(pct)}%
                  </span>
                </div>
                <div style={{ height: "4px", borderRadius: "9999px", background: "rgb(var(--brand-dark) / 0.08)" }}>
                  <div style={{
                    height: "100%", borderRadius: "9999px",
                    width: `${pct}%`, background: `rgb(${barColor})`,
                    transition: "width 0.4s ease",
                  }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail modal */}
      {detailModal.data && (
        <Modal isOpen={detailModal.isOpen} onClose={detailModal.close} title={detailModal.data.title}>
          <BatchDetail batch={detailModal.data} requests={requests} members={members} />
        </Modal>
      )}

      {/* Create modal */}
      <Modal isOpen={createModal.isOpen} onClose={createModal.close} title="New Payment Request">
        <PaymentRequestForm members={members} onClose={createModal.close} />
      </Modal>
    </>
  );
}
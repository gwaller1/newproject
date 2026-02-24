"use client";

/* src/components/payments/MemberPayments.tsx */
import type { PaymentRequest, PaymentStatus } from "@/types/club";

type Props = {
  /** Pre-filtered to just this member's requests */
  requests: PaymentRequest[];
  memberId: string;
};

const statusConfig: Record<PaymentStatus, { label: string; color: string; icon: string }> = {
  pending:   { label: "Due",       color: "var(--brand-warning)", icon: "⏳" },
  overdue:   { label: "Overdue",   color: "var(--brand-danger)",  icon: "🔴" },
  paid:      { label: "Paid",      color: "var(--brand-success)", icon: "✅" },
  cancelled: { label: "Cancelled", color: "var(--brand-accent2)", icon: "✕"  },
};

function fmtAmount(cents: number, currency: string) {
  return new Intl.NumberFormat("en-IE", { style: "currency", currency }).format(cents / 100);
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IE", { day: "numeric", month: "long", year: "numeric" });
}

function PaymentCard({ request }: { request: PaymentRequest }) {
  const { label, color, icon } = statusConfig[request.status];
  const isActionable = request.status === "pending" || request.status === "overdue";

  return (
    <div style={{
      padding: "16px 18px", borderRadius: "14px",
      background: "rgb(var(--surface))",
      border: `1px solid ${isActionable ? `rgb(${color} / 0.2)` : "rgb(var(--divider) / var(--divider-opacity))"}`,
      display: "flex", flexDirection: "column", gap: "12px",
      opacity: request.status === "cancelled" ? 0.6 : 1,
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px" }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ margin: "0 0 3px", fontSize: "var(--text-base)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
            {request.title}
          </p>
          {request.description && (
            <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
              {request.description}
            </p>
          )}
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <p style={{ margin: "0 0 4px", fontSize: "var(--text-xl)", fontWeight: "var(--fw-bold)", color: isActionable ? `rgb(${color})` : "rgb(var(--text))" }}>
            {fmtAmount(request.amount, request.currency)}
          </p>
          {/* Status badge */}
          <span style={{
            display: "inline-flex", alignItems: "center", gap: "4px",
            fontSize: "10px", fontWeight: "var(--fw-semibold)",
            color: `rgb(${color})`, background: `rgb(${color} / 0.1)`,
            border: `1px solid rgb(${color} / 0.2)`,
            borderRadius: "9999px", padding: "2px 8px",
            letterSpacing: "0.04em", textTransform: "uppercase",
          }}>
            {icon} {label}
          </span>
        </div>
      </div>

      {/* Date info */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
          {request.status === "paid"
            ? `Paid on ${fmtDate(request.paidAt!)}`
            : `Due ${fmtDate(request.dueDate)}`}
        </span>

        {/* Pay Now CTA */}
        {isActionable && (
          <button style={{
            padding: "7px 16px", borderRadius: "8px", border: "none",
            background: `rgb(${color})`,
            color: "white",
            fontSize: "var(--text-xs)", fontWeight: "var(--fw-bold)",
            cursor: "pointer", fontFamily: "inherit",
            display: "flex", alignItems: "center", gap: "5px",
          }}>
            💳 Pay Now
          </button>
        )}
      </div>

      {/* Stripe placeholder notice */}
      {isActionable && (
        <p style={{
          margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))",
          padding: "8px 10px", borderRadius: "8px",
          background: "rgb(var(--brand-dark) / 0.03)",
          border: "1px solid rgb(var(--divider) / var(--divider-opacity))",
        }}>
          Secure online payment coming soon — contact your club treasurer to pay by bank transfer in the meantime.
        </p>
      )}
    </div>
  );
}

export function MemberPayments({ requests }: Props) {
  const outstanding = requests.filter((r) => r.status === "pending" || r.status === "overdue");
  const history     = requests.filter((r) => r.status === "paid" || r.status === "cancelled");

  const totalOutstanding = outstanding.reduce((s, r) => s + r.amount, 0);
  const currency = requests[0]?.currency ?? "EUR";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>

      {/* Header */}
      <div>
        <h2 style={{ margin: "0 0 4px", fontSize: "var(--text-2xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
          Payments
        </h2>
        <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
          Your outstanding requests and payment history
        </p>
      </div>

      {/* Outstanding summary */}
      {outstanding.length > 0 && (
        <div style={{
          padding: "20px", borderRadius: "16px",
          background: "rgb(var(--brand-warning) / 0.05)",
          border: "1px solid rgb(var(--brand-warning) / 0.2)",
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px",
          flexWrap: "wrap",
        }}>
          <div>
            <p style={{ margin: "0 0 2px", fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
              Total outstanding
            </p>
            <p style={{ margin: 0, fontSize: "var(--text-3xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--brand-warning))", lineHeight: 1 }}>
              {fmtAmount(totalOutstanding, currency)}
            </p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ margin: "0 0 2px", fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
              {outstanding.length} request{outstanding.length !== 1 ? "s" : ""} pending
            </p>
            {outstanding.some((r) => r.status === "overdue") && (
              <p style={{ margin: 0, fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--brand-danger))" }}>
                ⚠️ Some payments are overdue
              </p>
            )}
          </div>
        </div>
      )}

      {/* No outstanding */}
      {outstanding.length === 0 && (
        <div style={{
          padding: "32px", borderRadius: "16px", textAlign: "center",
          background: "rgb(var(--brand-success) / 0.04)",
          border: "1px solid rgb(var(--brand-success) / 0.15)",
        }}>
          <p style={{ margin: "0 0 4px", fontSize: "22px" }}>✅</p>
          <p style={{ margin: "0 0 2px", fontSize: "var(--text-base)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
            All payments up to date
          </p>
          <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
            You have no outstanding requests.
          </p>
        </div>
      )}

      {/* Outstanding requests */}
      {outstanding.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <p style={{ margin: "0 0 4px", fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Outstanding
          </p>
          {outstanding.map((r) => <PaymentCard key={r.id} request={r} />)}
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <p style={{ margin: "0 0 4px", fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            History
          </p>
          {history.map((r) => <PaymentCard key={r.id} request={r} />)}
        </div>
      )}

      {requests.length === 0 && (
        <p style={{ fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
          No payment requests have been sent to you yet.
        </p>
      )}
    </div>
  );
}
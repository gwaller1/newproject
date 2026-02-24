"use client";

/* src/components/member/MemberEvents.tsx
 *
 * Member-facing event list — shows only active events.
 * Members can register directly from this view.
 */

import { useState } from "react";
import type { ClubEvent, EventRegistration, PaymentRequest } from "@/types/club";
import { Modal } from "@/components/Modal";
import { useModal } from "@/hooks/useModal";

type Props = {
  events:          ClubEvent[];
  registrations:   EventRegistration[];
  memberId:        string;
  memberName:      string;
  onCreatePayment: (req: PaymentRequest) => void;
  onCancelPayment: (eventId: string) => void;
  onNavigateToPayments: () => void;
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IE", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-IE", {
    hour: "2-digit", minute: "2-digit",
  });
}

function fmtPrice(cents: number, currency: string) {
  if (cents === 0) return "Free";
  return new Intl.NumberFormat("en-IE", { style: "currency", currency }).format(cents / 100);
}

function SlotBar({ booked, total }: { booked: number; total: number }) {
  const pct  = total > 0 ? (booked / total) * 100 : 0;
  const full = pct >= 100;
  const remaining = total - booked;
  const color = full
    ? "var(--brand-danger)"
    : pct > 75
    ? "var(--brand-warning)"
    : "var(--brand-success)";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <div style={{ height: "5px", borderRadius: "9999px", background: "rgb(var(--brand-dark) / 0.08)" }}>
        <div style={{
          height: "100%", borderRadius: "9999px",
          width: `${Math.min(pct, 100)}%`,
          background: `rgb(${color})`,
          transition: "width 0.4s ease",
        }} />
      </div>
      <p style={{ margin: 0, fontSize: "var(--text-xs)", color: full ? `rgb(${color})` : "rgb(var(--muted))" }}>
        {full ? "Fully booked — join the waitlist" : `${remaining} place${remaining !== 1 ? "s" : ""} remaining`}
      </p>
    </div>
  );
}

// ─── Registration modal ───────────────────────────────────────────────────────

type PayChoice = "none" | "now" | "later";

function RegisterModal({
  event, onClose, onConfirm, alreadyRegistered, onNavigateToPayments,
}: {
  event: ClubEvent;
  onClose: () => void;
  onConfirm: (payChoice: PayChoice) => void;
  alreadyRegistered: boolean;
  onNavigateToPayments: () => void;
}) {
  type Step = "details" | "payment" | "stripe" | "success";
  const isPaid = event.priceMember > 0;
  const full   = event.bookedSlots >= event.totalSlots;

  const [step,      setStep]      = useState<Step>(alreadyRegistered ? "success" : "details");
  const [notes,     setNotes]     = useState("");
  const [payChoice, setPayChoice] = useState<PayChoice>("none");
  const [stripeLoading, setStripeLoading] = useState(false);

  function handleConfirmDetails() {
    if (isPaid && !full) {
      setStep("payment");
    } else {
      // Free event or waitlist — register immediately
      onConfirm("none");
      setStep("success");
    }
  }

  function handlePayLater() {
    setPayChoice("later");
    onConfirm("later");
    setStep("success");
  }

  async function handlePayNow() {
    setPayChoice("now");
    setStep("stripe");
    // Simulate Stripe checkout
    setStripeLoading(true);
    await new Promise((r) => setTimeout(r, 1800));
    setStripeLoading(false);
    onConfirm("now");
    setStep("success");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>

      {/* Hero image */}
      {event.imageUrl && (
        <div style={{ margin: "-24px -24px 0", height: "180px", overflow: "hidden", position: "relative", flexShrink: 0 }}>
          <img src={event.imageUrl} alt={event.title}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          <div style={{ position: "absolute", inset: 0,
            background: "linear-gradient(to top, rgb(var(--brand-dark) / 0.6) 0%, transparent 55%)" }} />
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "20px", paddingTop: event.imageUrl ? "20px" : "0" }}>

        {/* ── Step: details ── */}
        {step === "details" && (
          <>
            <div>
              <h3 style={{ margin: "0 0 4px", fontSize: "var(--text-xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
                {event.title}
              </h3>
              <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))", lineHeight: "var(--lh-normal)" }}>
                {event.description}
              </p>
            </div>

            <div style={{ height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              {[
                { label: "Päivämäärä", value: fmtDate(event.startsAt) },
                { label: "Aika",       value: `${fmtTime(event.startsAt)} – ${fmtTime(event.endsAt)}` },
                { label: "Paikka",     value: event.location },
                { label: "Hinta",      value: fmtPrice(event.priceMember, event.currency) },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p style={{ margin: "0 0 2px", fontSize: "var(--text-xs)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: "var(--fw-semibold)" }}>{label}</p>
                  <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--text))", fontWeight: "var(--fw-medium)" }}>{value}</p>
                </div>
              ))}
            </div>

            <SlotBar booked={event.bookedSlots} total={event.totalSlots} />

            {!full && (
              <div>
                <label style={{ display: "block", marginBottom: "6px", fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Lisätietoja järjestäjälle (vapaaehtoinen)
                </label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ruokarajoitteet, esteettömyystarpeet, kysymykset…"
                  rows={3}
                  style={{ width: "100%", boxSizing: "border-box", padding: "9px 12px", borderRadius: "10px",
                    border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
                    background: "rgb(var(--bg))", fontSize: "var(--text-sm)",
                    color: "rgb(var(--text))", outline: "none", fontFamily: "inherit", resize: "vertical" }}
                />
              </div>
            )}

            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <button onClick={onClose} style={{ padding: "9px 18px", borderRadius: "10px", cursor: "pointer",
                fontFamily: "inherit", fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)",
                border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
                background: "transparent", color: "rgb(var(--muted))" }}>
                Peruuta
              </button>
              <button onClick={handleConfirmDetails} style={{ padding: "9px 20px", borderRadius: "10px", border: "none",
                background: full ? "rgb(var(--brand-accent2))" : "rgb(var(--brand-primary))",
                color: "rgb(var(--brand-white))",
                fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
                cursor: "pointer", fontFamily: "inherit" }}>
                {full ? "Liity jonotuslistalle" : isPaid ? "Jatka →" : "Ilmoittaudu"}
              </button>
            </div>
          </>
        )}

        {/* ── Step: payment choice ── */}
        {step === "payment" && (
          <>
            <div style={{ textAlign: "center", paddingTop: "8px" }}>
              <p style={{ margin: "0 0 4px", fontSize: "var(--text-lg)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
                Miten haluat maksaa?
              </p>
              <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
                Tapahtumamaksu on{" "}
                <strong style={{ color: "rgb(var(--text))" }}>
                  {fmtPrice(event.priceMember, event.currency)}
                </strong>
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {/* Pay now */}
              <button onClick={handlePayNow} style={{
                padding: "16px 20px", borderRadius: "14px", border: "2px solid rgb(var(--brand-primary) / 0.25)",
                background: "rgb(var(--brand-primary) / 0.05)",
                cursor: "pointer", fontFamily: "inherit", textAlign: "left",
                display: "flex", alignItems: "center", gap: "14px",
              }}>
                <span style={{ fontSize: "26px", lineHeight: 1 }}>💳</span>
                <div>
                  <p style={{ margin: "0 0 2px", fontSize: "var(--text-sm)", fontWeight: "var(--fw-bold)", color: "rgb(var(--brand-primary))" }}>
                    Maksa nyt
                  </p>
                  <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                    Maksa kortilla tai verkkopankilla. Ilmoittautuminen vahvistuu heti.
                  </p>
                </div>
                <span style={{ marginLeft: "auto", fontSize: "18px", color: "rgb(var(--brand-primary))" }}>→</span>
              </button>

              {/* Pay later */}
              <button onClick={handlePayLater} style={{
                padding: "16px 20px", borderRadius: "14px",
                border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
                background: "transparent",
                cursor: "pointer", fontFamily: "inherit", textAlign: "left",
                display: "flex", alignItems: "center", gap: "14px",
              }}>
                <span style={{ fontSize: "26px", lineHeight: 1 }}>📋</span>
                <div>
                  <p style={{ margin: "0 0 2px", fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
                    Maksa myöhemmin
                  </p>
                  <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                    Ilmoittautuminen vahvistuu — maksupyyntö lähetetään Maksut-välilehdelle.
                  </p>
                </div>
              </button>
            </div>

            <button onClick={() => setStep("details")} style={{ alignSelf: "center",
              padding: "6px 12px", borderRadius: "8px", border: "none",
              background: "transparent", cursor: "pointer", fontFamily: "inherit",
              fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
              ← Takaisin
            </button>
          </>
        )}

        {/* ── Step: stripe loading ── */}
        {step === "stripe" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "20px", padding: "32px 0" }}>
            <div style={{ width: "52px", height: "52px", borderRadius: "14px",
              background: "linear-gradient(135deg, #635bff, #8b83ff)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "24px", boxShadow: "0 4px 16px rgb(99 91 255 / 0.3)" }}>
              💳
            </div>
            {stripeLoading ? (
              <>
                <div style={{ width: "28px", height: "28px", borderRadius: "50%",
                  border: "3px solid rgb(var(--brand-primary) / 0.2)",
                  borderTopColor: "rgb(var(--brand-primary))",
                  animation: "spin 0.7s linear infinite" }} />
                <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
                  Käsitellään maksua…
                </p>
              </>
            ) : null}
            <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))", textAlign: "center" }}>
              Tässä olisi oikea Stripe Checkout -ikkuna.<br />
              Kytke Stripe-avaimet ottaaksesi käteismaksut käyttöön.
            </p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        )}

        {/* ── Step: success ── */}
        {step === "success" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center",
            gap: "16px", padding: "24px 0", textAlign: "center" }}>
            <div style={{ width: "60px", height: "60px", borderRadius: "50%",
              background: "rgb(var(--brand-success) / 0.12)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "28px" }}>
              ✅
            </div>
            <div>
              <h3 style={{ margin: "0 0 6px", fontSize: "var(--text-xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
                Olet ilmoittautunut!
              </h3>
              {payChoice === "later" ? (
                <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))", lineHeight: "var(--lh-normal)" }}>
                  Ilmoittautuminen vahvistettu. Maksupyyntö on nyt Maksut-välilehdellä — muista maksaa ennen eräpäivää!
                </p>
              ) : payChoice === "now" ? (
                <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
                  Maksu suoritettu. Nähdään tapahtumassa!
                </p>
              ) : (
                <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
                  Vahvistus lähetetään sähköpostiisi. Nähdään tapahtumassa!
                </p>
              )}
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              {payChoice === "later" && (
                <button onClick={() => { onClose(); onNavigateToPayments(); }} style={{
                  padding: "10px 20px", borderRadius: "10px", border: "none",
                  background: "rgb(var(--brand-warning) / 0.12)", color: "rgb(var(--brand-warning))",
                  fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
                  cursor: "pointer", fontFamily: "inherit" }}>
                  Siirry maksamaan →
                </button>
              )}
              <button onClick={onClose} style={{
                padding: "10px 24px", borderRadius: "10px", border: "none",
                background: "rgb(var(--brand-primary))", color: "rgb(var(--brand-white))",
                fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
                cursor: "pointer", fontFamily: "inherit" }}>
                Valmis
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function MemberEvents({ events, registrations, memberId, memberName, onCreatePayment, onCancelPayment, onNavigateToPayments }: Props) {
  const [myRegs, setMyRegs] = useState<Set<string>>(
    () => new Set(
      registrations
        .filter((r) => r.memberId === memberId && r.status === "confirmed")
        .map((r) => r.eventId)
    )
  );

  function handleRegister(eventId: string, payChoice: "none" | "now" | "later") {
    setMyRegs((prev) => new Set([...prev, eventId]));

    const event = events.find((e) => e.id === eventId);
    if (!event || event.priceMember === 0) return; // free event — no payment needed

    const req: PaymentRequest = {
      id:        `pr-ev-${eventId}-${Date.now()}`,
      title:     event.title,
      amount:    event.priceMember,
      currency:  event.currency,
      dueDate:   event.startsAt.split("T")[0], // due by event date
      memberId,
      status:    payChoice === "now" ? "paid" : "pending",
      createdAt: new Date().toISOString(),
      ...(payChoice === "now" ? { paidAt: new Date().toISOString() } : {}),
    };
    onCreatePayment(req);
  }

  function handleCancel(eventId: string) {
    setMyRegs((prev) => { const next = new Set(prev); next.delete(eventId); return next; });
    onCancelPayment(eventId); // flag the payment request for admin review
  }

  const modal = useModal<ClubEvent>();

  // Members only see active events — no drafts, no cancelled
  const activeEvents = events
    .filter((e) => e.status === "active")
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  const upcomingEvents = activeEvents.filter((e) => new Date(e.startsAt) >= new Date());
  const pastEvents     = activeEvents.filter((e) => new Date(e.startsAt) <  new Date());

  function EventCard({ event }: { event: ClubEvent }) {
    const full = event.bookedSlots >= event.totalSlots;
    return (
      <div style={{
        background: "rgb(var(--surface))", borderRadius: "16px",
        border: "1px solid rgb(var(--divider) / var(--divider-opacity))",
        overflow: "hidden", display: "flex", flexDirection: "column",
      }}>
        {/* Hero image */}
        {event.imageUrl && (
          <div style={{ height: "180px", overflow: "hidden", flexShrink: 0, position: "relative" }}>
            <img
              src={event.imageUrl} alt={event.title}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
            {full && (
              <div style={{
                position: "absolute", top: "10px", right: "10px",
                padding: "4px 10px", borderRadius: "9999px",
                background: "rgb(var(--brand-danger))", color: "white",
                fontSize: "10px", fontWeight: "var(--fw-bold)",
                letterSpacing: "0.04em", textTransform: "uppercase",
              }}>
                Full
              </div>
            )}
          </div>
        )}

        <div style={{ padding: "18px", display: "flex", flexDirection: "column", gap: "12px", flex: 1 }}>
          <h3 style={{ margin: 0, fontSize: "var(--text-lg)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))", lineHeight: "var(--lh-snug)" }}>
            {event.title}
          </h3>

          <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))", lineHeight: "var(--lh-normal)" }}>
            {event.description.slice(0, 110)}{event.description.length > 110 ? "…" : ""}
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <span style={{ fontSize: "var(--text-sm)", color: "rgb(var(--text))", fontWeight: "var(--fw-medium)" }}>
              📅 {fmtDate(event.startsAt)}
            </span>
            <span style={{ fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
              🕐 {fmtTime(event.startsAt)} – {fmtTime(event.endsAt)}
            </span>
            <span style={{ fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
              📍 {event.location}
            </span>
          </div>

          {/* Price row */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "10px 12px", borderRadius: "10px",
            background: "rgb(var(--brand-dark) / 0.03)",
            border: "1px solid rgb(var(--divider) / var(--divider-opacity))",
          }}>
            <div>
              <p style={{ margin: "0 0 1px", fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>Member price</p>
              <p style={{ margin: 0, fontSize: "var(--text-lg)", fontWeight: "var(--fw-bold)", color: "rgb(var(--brand-primary))" }}>
                {fmtPrice(event.priceMember, event.currency)}
              </p>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ margin: "0 0 1px", fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>Guest price</p>
              <p style={{ margin: 0, fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
                {fmtPrice(event.priceNonMember, event.currency)}
              </p>
            </div>
          </div>

          <SlotBar booked={event.bookedSlots} total={event.totalSlots} />

          <button
            onClick={() => modal.open(event)}
            style={{
              padding: "10px", borderRadius: "10px", border: "none",
              background: full
                ? "rgb(var(--brand-dark) / 0.06)"
                : "rgb(var(--brand-primary))",
              color: full ? "rgb(var(--muted))" : "rgb(var(--brand-white))",
              fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
              cursor: "pointer", fontFamily: "inherit",
              transition: "background 0.15s ease",
            }}
          >
            {myRegs.has(event.id) ? "✓ Registered" : full ? "View Details / Waitlist" : "Register →"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", gap: "40px" }}>

        {/* Page heading */}
        <div>
          <h2 style={{ margin: "0 0 6px", fontSize: "var(--text-2xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
            Events
          </h2>
          <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
            Upcoming events open for registration
          </p>
        </div>

        {/* Upcoming */}
        {upcomingEvents.length === 0 ? (
          <div style={{
            padding: "48px 24px", textAlign: "center", borderRadius: "16px",
            border: "1px dashed rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
          }}>
            <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
              No upcoming events at the moment. Check back soon!
            </p>
          </div>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(300px, 100%), 1fr))",
            gap: "20px",
          }}>
            {upcomingEvents.map((e) => <EventCard key={e.id} event={e} />)}
          </div>
        )}

        {/* Past events — collapsed, muted */}
        {pastEvents.length > 0 && (
          <div>
            <p style={{ margin: "0 0 14px", fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Past Events
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {pastEvents.map((e) => (
                <div key={e.id} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "12px 16px", borderRadius: "12px",
                  background: "rgb(var(--surface))",
                  border: "1px solid rgb(var(--divider) / var(--divider-opacity))",
                  opacity: 0.7,
                }}>
                  <div>
                    <p style={{ margin: "0 0 2px", fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>{e.title}</p>
                    <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>{fmtDate(e.startsAt)}</p>
                  </div>
                  <span style={{
                    fontSize: "10px", fontWeight: "var(--fw-semibold)",
                    color: "rgb(var(--muted))",
                    background: "rgb(var(--brand-dark) / 0.06)",
                    borderRadius: "9999px", padding: "3px 8px",
                    textTransform: "uppercase", letterSpacing: "0.04em",
                  }}>
                    Completed
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Registration modal */}
      {modal.data && (
        <Modal isOpen={modal.isOpen} onClose={modal.close} title={modal.data.title}>
          <RegisterModal
            event={modal.data}
            onClose={modal.close}
            onConfirm={(payChoice) => handleRegister(modal.data!.id, payChoice)}
            alreadyRegistered={myRegs.has(modal.data.id)}
            onNavigateToPayments={onNavigateToPayments}
          />
        </Modal>
      )}
    </>
  );
}
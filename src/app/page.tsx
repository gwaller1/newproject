"use client";

/* src/app/page.tsx */
import { useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { ReAuthModal } from "@/components/auth/ReAuthModal";
import { ProfileMenu } from "@/components/auth/ProfileMenu";
import { AppShell } from "@/components/AppShell";
import { Container } from "@/components/Container";
import { Card } from "@/components/Card";
import { MemberList } from "@/components/members/MemberList";
import { EventList } from "@/components/events/EventList";
import { CommsPanel } from "@/components/comms/CommsPanel";
import { PaymentRequestList } from "@/components/payments/PaymentRequestList";
import { MemberShell } from "@/components/member/MemberShell";
import { MemberEvents } from "@/components/member/MemberEvents";
import { MemberPayments } from "@/components/payments/MemberPayments";
import { MemberProfile } from "@/components/member/MemberProfile";
import { NoticeboardAdmin } from "@/components/noticeboard/NoticeboardAdmin";
import { DocumentAdmin } from "@/components/documents/DocumentAdmin";
import { SeasonManager } from "@/components/season/SeasonManager";
import { Noticeboard } from "@/components/member/Noticeboard";
import { AboutPage } from "@/components/member/AboutPage";
import { DocumentLibrary } from "@/components/member/DocumentLibrary";
import {
  DEMO_MEMBERS, DEMO_EVENTS, CURRENT_SEASON,
  DEMO_PAYMENT_REQUESTS, DEMO_PAYMENT_BATCHES, DEMO_REGISTRATIONS,
  PAST_SEASONS, DEFAULT_CLUB_SETTINGS,
} from "@/data/demo";
import { NOTICES, DOCUMENTS } from "@/data/clubInfo";
import type { Notice, Season, ClubSettings, PaymentRequest } from "@/types/club";
import type { ClubDocument } from "@/data/clubInfo";

// ─── Types ────────────────────────────────────────────────────────────────────

type AdminSection = "members" | "events" | "payments" | "comms" | "noticeboard" | "documents" | "season";
type MemberPage   = "home" | "events" | "payments" | "documents" | "about" | "profile";

const ADMIN_SECTIONS: { id: AdminSection; label: string; icon: string }[] = [
  { id: "members",  label: "Members",        icon: "👥" },
  { id: "events",   label: "Events",         icon: "📅" },
  { id: "payments", label: "Payments",       icon: "💳" },
  { id: "comms",    label: "Communications", icon: "✉️"  },
  { id: "noticeboard", label: "Noticeboard", icon: "📋"  },
  { id: "documents",   label: "Documents",   icon: "📁"  },
  { id: "season",      label: "Season",      icon: "🗓"   },
];

// ─── Admin sidebar ────────────────────────────────────────────────────────────

function AdminSidebar({ setViewAs, paymentRequests }: { setViewAs: (role: "admin" | "member") => void; paymentRequests: PaymentRequest[] }) {
  const overdueCount  = paymentRequests.filter((r) => r.status === "overdue").length;
  const pendingCount  = paymentRequests.filter((r) => r.status === "pending").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <p style={{
        margin: "0 0 10px",
        fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
        letterSpacing: "0.08em", textTransform: "uppercase", color: "rgb(var(--muted))",
      }}>
        Season Overview
      </p>

      <div style={{
        padding: "10px 12px", borderRadius: "10px", marginBottom: "8px",
        background: "rgb(var(--brand-primary) / 0.06)",
        border: "1px solid rgb(var(--brand-primary) / 0.12)",
      }}>
        <p style={{ margin: "0 0 2px", fontSize: "var(--text-sm)", fontWeight: "var(--fw-bold)", color: "rgb(var(--brand-primary))" }}>
          {CURRENT_SEASON.label}
        </p>
        <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>Current Season</p>
      </div>

      {[
        { label: "Total Members",   value: DEMO_MEMBERS.length },
        { label: "Active",          value: DEMO_MEMBERS.filter((m) => m.status === "active").length },
        { label: "Unpaid",          value: DEMO_MEMBERS.filter((m) => m.status === "unpaid").length },
        { label: "Lapsed",          value: DEMO_MEMBERS.filter((m) => m.status === "lapsed").length },
        { label: "Upcoming Events", value: DEMO_EVENTS.filter((e) => e.status === "active").length  },
        { label: "Payments Pending", value: pendingCount, warn: false },
        { label: "Payments Overdue", value: overdueCount, warn: overdueCount > 0 },
      ].map(({ label, value, warn }) => (
        <div key={label} style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "9px 0",
          borderBottom: "1px solid rgb(var(--divider) / var(--divider-opacity))",
        }}>
          <span style={{ fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>{label}</span>
          <span style={{
            fontSize: "var(--text-sm)", fontWeight: "var(--fw-bold)",
            fontVariantNumeric: "tabular-nums",
            color: warn ? "rgb(var(--brand-danger))" : "rgb(var(--text))",
          }}>
            {value}
          </span>
        </div>
      ))}

      <button onClick={() => setViewAs("member")} style={{
        marginTop: "20px", padding: "10px 14px", borderRadius: "10px",
        border: "1px solid rgb(var(--brand-info) / 0.25)",
        background: "rgb(var(--brand-info) / 0.06)", color: "rgb(var(--brand-info))",
        fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
        cursor: "pointer", fontFamily: "inherit",
        display: "flex", alignItems: "center", gap: "8px", width: "100%",
      }}>
        <span>👁</span> Preview Member View
      </button>
    </div>
  );
}

// ─── Admin view ───────────────────────────────────────────────────────────────

function AdminView({ notices, onNoticesChange, documents, onDocumentsChange, currentSeason, pastSeasons, clubSettings, paymentRequests, onSeasonChange, onSettingsChange, onAcknowledgeReview }: { notices: Notice[]; onNoticesChange: (n: Notice[]) => void; documents: ClubDocument[]; onDocumentsChange: (d: ClubDocument[]) => void; currentSeason: Season; pastSeasons: Season[]; clubSettings: ClubSettings; paymentRequests: PaymentRequest[]; onSeasonChange: (current: Season, past: Season[]) => void; onSettingsChange: (s: ClubSettings) => void; onAcknowledgeReview: (id: string) => void; }) {
  const [section, setSection] = useState<AdminSection>("members");
  const { setViewAs } = useAuth();

  return (
    <AppShell
      sidebarContent={<AdminSidebar setViewAs={setViewAs} paymentRequests={paymentRequests} />}
      sidebarTitle="Club Overview"
      headerRight={<ProfileMenu />}
    >
      <Container>
        {/* Tab bar */}
        <div className="tab-scroll" style={{
          display: "flex", gap: "4px", marginBottom: "28px",
          borderBottom: "1px solid rgb(var(--divider) / var(--divider-opacity))",
          overflowX: "auto", overflowY: "visible",
          WebkitOverflowScrolling: "touch",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          flexShrink: 0,
        }}>
          {ADMIN_SECTIONS.map(({ id, label, icon }) => {
            const overdueCount = id === "payments"
              ? paymentRequests.filter((r) => r.status === "overdue").length
              : 0;
            return (
              <button key={id} onClick={() => setSection(id)} style={{
                display: "flex", alignItems: "center", gap: "7px",
                padding: "10px 16px", borderRadius: "8px 8px 0 0",
                border: "none", cursor: "pointer", fontFamily: "inherit",
                fontSize: "var(--text-sm)", flexShrink: 0, whiteSpace: "nowrap",
                fontWeight: section === id ? "var(--fw-semibold)" : "var(--fw-medium)",
                background: "transparent",
                color: section === id ? "rgb(var(--brand-primary))" : "rgb(var(--muted))",
                borderBottom: section === id
                  ? "2px solid rgb(var(--brand-primary))"
                  : "2px solid transparent",
                marginBottom: "-1px", transition: "color 0.15s ease",
                position: "relative",
              }}>
                <span>{icon}</span>{label}
                {overdueCount > 0 && (
                  <span style={{
                    padding: "1px 6px", borderRadius: "9999px",
                    background: "rgb(var(--brand-danger))", color: "white",
                    fontSize: "9px", fontWeight: "var(--fw-bold)",
                  }}>
                    {overdueCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <Card>
          {section === "members"  && <MemberList members={DEMO_MEMBERS} />}
          {section === "events"   && <EventList  events={DEMO_EVENTS} registrations={DEMO_REGISTRATIONS} members={DEMO_MEMBERS} />}
          {section === "payments" && (
            <PaymentRequestList
              requests={paymentRequests}
              batches={DEMO_PAYMENT_BATCHES}
              members={DEMO_MEMBERS}
              onAcknowledgeReview={onAcknowledgeReview}
            />
          )}
          {section === "comms"    && <CommsPanel members={DEMO_MEMBERS} />}
          {section === "noticeboard" && <NoticeboardAdmin notices={notices} onChange={onNoticesChange} />}
          {section === "documents"   && <DocumentAdmin documents={documents} onChange={onDocumentsChange} />}
          {section === "season"      && <SeasonManager currentSeason={currentSeason} pastSeasons={pastSeasons} settings={clubSettings} members={DEMO_MEMBERS} payments={paymentRequests} onSettingsChange={onSettingsChange} onSeasonChange={onSeasonChange} />}
        </Card>
      </Container>
    </AppShell>
  );
}

// ─── Member view ──────────────────────────────────────────────────────────────

function MemberView({ notices, documents, paymentRequests, onCreatePayment, onCancelPayment }: {
  notices: Notice[];
  documents: ClubDocument[];
  paymentRequests: PaymentRequest[];
  onCreatePayment: (req: PaymentRequest) => void;
  onCancelPayment: (eventId: string) => void;
}) {
  const [page, setPage] = useState<MemberPage>("home");
  const { user } = useAuth();

  const memberId     = user?.id ?? "m9";
  const memberObj    = DEMO_MEMBERS.find((m) => m.id === memberId) ?? DEMO_MEMBERS[8];
  const memberName   = `${memberObj.firstName} ${memberObj.lastName}`;
  const myPayments   = paymentRequests.filter((r) => r.memberId === memberId);
  const outstandingCount = myPayments.filter((r) => r.status === "pending" || r.status === "overdue").length;

  return (
    <MemberShell
      activePage={page}
      onNavigate={(p) => setPage(p as MemberPage)}
      paymentsBadge={outstandingCount}
      onNavigateToProfile={() => setPage("profile")}
    >
      {page === "home"      && <Noticeboard notices={notices} />}
      {page === "events"    && (
        <MemberEvents
          events={DEMO_EVENTS}
          registrations={DEMO_REGISTRATIONS}
          memberId={memberId}
          memberName={memberName}
          onCreatePayment={onCreatePayment}
          onCancelPayment={onCancelPayment}
          onNavigateToPayments={() => setPage("payments")}
        />
      )}
      {page === "payments"  && <MemberPayments requests={myPayments} memberId={memberId} />}
      {page === "documents" && <DocumentLibrary documents={documents} />}
      {page === "about"     && <AboutPage />}
      {page === "profile"   && (
        <MemberProfile
          member={memberObj}
          payments={myPayments}
          onNavigateToPayments={() => setPage("payments")}
        />
      )}
    </MemberShell>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────

function AppRoot() {
  const { viewAs } = useAuth();
  const [notices,        setNotices]        = useState<Notice[]>(NOTICES);
  const [documents,      setDocuments]      = useState<ClubDocument[]>(DOCUMENTS);
  const [currentSeason,  setCurrentSeason]  = useState<Season>(CURRENT_SEASON);
  const [pastSeasons,    setPastSeasons]    = useState<Season[]>(PAST_SEASONS);
  const [clubSettings,   setClubSettings]   = useState<ClubSettings>(DEFAULT_CLUB_SETTINGS);
  const [paymentRequests, setPaymentRequests] = useState<PaymentRequest[]>(DEMO_PAYMENT_REQUESTS);

  /** Called when a member registers for a paid event */
  function handleCreatePayment(req: PaymentRequest) {
    setPaymentRequests((prev) => [...prev, req]);
  }

  /** Called when a member cancels an event registration — flags the payment for admin review */
  function handleCancelPayment(eventId: string) {
    setPaymentRequests((prev) =>
      prev.map((r) =>
        // Match the auto-generated event payment request for this member
        r.id.startsWith(`pr-ev-${eventId}`)
          ? { ...r, status: "cancelled" as const, needsAdminReview: true, reviewReason: "Member cancelled event registration" }
          : r
      )
    );
  }

  /** Admin acknowledges a flagged payment request — clears the review flag */
  function handleAcknowledgeReview(requestId: string) {
    setPaymentRequests((prev) =>
      prev.map((r) => r.id === requestId ? { ...r, needsAdminReview: false } : r)
    );
  }

  return (
    <>
      {viewAs === "admin" ? (
        <AdminView
          notices={notices} onNoticesChange={setNotices}
          documents={documents} onDocumentsChange={setDocuments}
          currentSeason={currentSeason} pastSeasons={pastSeasons}
          clubSettings={clubSettings}
          paymentRequests={paymentRequests}
          onSeasonChange={(cur, past) => { setCurrentSeason(cur); setPastSeasons(past); }}
          onSettingsChange={setClubSettings}
          onAcknowledgeReview={handleAcknowledgeReview}
        />
      ) : (
        <MemberView
          notices={notices} documents={documents}
          paymentRequests={paymentRequests}
          onCreatePayment={handleCreatePayment}
          onCancelPayment={handleCancelPayment}
        />
      )}
      <ReAuthModal />
    </>
  );
}

export default function Home() {
  return (
    <AuthGuard>
      <AppRoot />
    </AuthGuard>
  );
}
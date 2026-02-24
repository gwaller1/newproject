/* src/types/club.ts */

// ─── Season ───────────────────────────────────────────────────────────────────

export type SeasonType =
  | "fixed"       // custom start/end dates
  | "calendar"    // Jan 1 – Dec 31
  | "rolling"     // 12 months from chosen start date
  | "custom-annual"; // same month/day each year (e.g. Mar 1 – Feb 28)

export type Season = {
  id:        string;
  label:     string;
  type:      SeasonType;
  startsAt:  string; // ISO date
  endsAt:    string; // ISO date
  current:   boolean;
  archived:  boolean;
  /** Stats snapshot taken at archive time */
  archivedStats?: {
    totalMembers:  number;
    activeMembers: number;
    paidMembers:   number;
    totalRevenue:  number;
    eventsHeld:    number;
  };
};

/** Club-level preferences that govern season behaviour */
export type ClubSettings = {
  /** When a new season opens, reset all active members to unpaid */
  autoResetMembersOnNewSeason: boolean;
  /** Automatically generate comms drafts during end-of-season workflow */
  autoGenerateSeasonComms: boolean;
  /** Default season type for new seasons */
  defaultSeasonType: SeasonType;
  /** For custom-annual: month (1-12) and day season starts */
  annualStartMonth: number;
  annualStartDay:   number;
};

// ─── Members ──────────────────────────────────────────────────────────────────

export type MemberStatus =
  | "active"
  | "unpaid"
  | "lapsed"
  | "inactive";

export type MemberTier =
  | "senior"
  | "junior"
  | "student"
  | "family"
  | "social";

export type MemberRole =
  | "member"
  | "coach"
  | "committee"
  | "treasurer"
  | "secretary"
  | "chairperson";

export type Member = {
  id:             string;
  firstName:      string;
  lastName:       string;
  email:          string;
  phone?:         string;
  dateOfBirth?:   string;
  tier:           MemberTier;
  status:         MemberStatus;
  role:           MemberRole;
  memberSince:    string;
  registeredAt:   string;
  paidAt?:        string;
  hasMedicalNote: boolean;
  emergencyContact?: {
    name:     string;
    phone:    string;
    relation: string;
  };
  tags?: string[];
};

// ─── Events ───────────────────────────────────────────────────────────────────

export type EventStatus = "draft" | "active" | "cancelled" | "completed";

export type ClubEvent = {
  id:               string;
  title:            string;
  description:      string;
  location:         string;
  locationAddress?: string;
  startsAt:         string;
  endsAt:           string;
  status:           EventStatus;
  totalSlots:       number;
  bookedSlots:      number;
  priceMember:      number; // cents
  priceNonMember:   number; // cents
  currency:         string;
  imageUrl?:        string;
  tags?:            string[];
};

// ─── Payments ─────────────────────────────────────────────────────────────────

export type PaymentStatus =
  | "pending"   // sent, awaiting payment
  | "paid"      // payment confirmed
  | "overdue"   // past due date, unpaid
  | "cancelled"; // voided by admin

/** A single payment request assigned to one member */
export type PaymentRequest = {
  id:          string;
  title:       string;
  description?: string;
  /** Amount in cents */
  amount:      number;
  currency:    string;
  dueDate:     string; // ISO date
  memberId:    string;
  status:      PaymentStatus;
  createdAt:   string; // ISO date
  /** ISO date payment was received */
  paidAt?:     string;
  /** Which batch this came from if created via group request */
  batchId?:    string;
  /** Flagged when member cancels their event registration — admin should review */
  needsAdminReview?: boolean;
  reviewReason?:     string;
};

/** A batch request sent to a group — expands into individual PaymentRequests */
export type PaymentBatch = {
  id:          string;
  title:       string;
  description?: string;
  amount:      number;
  currency:    string;
  dueDate:     string;
  createdAt:   string;
  memberIds:   string[];
};

// ─── Communications ───────────────────────────────────────────────────────────

export type RecipientGroup =
  | "all"
  | "active"
  | "unpaid"
  | "lapsed"
  | "senior"
  | "junior"
  | "student"
  | "family"
  | "social"
  | "coaches"
  | "committee";

export type EmailDraft = {
  subject:    string;
  body:       string;
  recipients: RecipientGroup[];
};

// ─── Event Registrations ──────────────────────────────────────────────────────

export type RegistrationStatus = "confirmed" | "waitlisted" | "cancelled";

export type EventRegistration = {
  id:         string;
  eventId:    string;
  memberId:   string;
  status:     RegistrationStatus;
  registeredAt: string; // ISO date
  notes?:     string;
  /** True if admin manually added this registration */
  addedByAdmin?: boolean;
};

// ─── Noticeboard ──────────────────────────────────────────────────────────────

export type NoticeKind = "info" | "warning" | "success";

export type Notice = {
  id:       string;
  title:    string;
  body:     string;
  postedAt: string;
  pinned:   boolean;
  kind:     NoticeKind;
  author:   string;
};
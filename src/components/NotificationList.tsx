"use client";

/* src/components/NotificationList.tsx */
import type { ReactNode } from "react";
import { Modal } from "@/components/Modal";
import { useModal } from "@/hooks/useModal";

// ─── Types ────────────────────────────────────────────────────────────────────

export type NotificationKind =
  | "info"
  | "success"
  | "warning"
  | "danger"
  | "primary";

export type NotificationItem = {
  id: string | number;
  message: ReactNode;
  sender: string;
  timestamp: string | Date;
  kind?: NotificationKind;
  unread?: boolean;
};

type Props = {
  items: NotificationItem[];
  className?: string;
  showAvatar?: boolean;
};

// ─── Token maps ───────────────────────────────────────────────────────────────

const kindColorToken: Record<NotificationKind, string> = {
  info:    "var(--brand-info)",
  success: "var(--brand-success)",
  warning: "var(--brand-warning)",
  danger:  "var(--brand-danger)",
  primary: "var(--brand-primary)",
};

const kindLabel: Record<NotificationKind, string> = {
  info:    "Info",
  success: "Success",
  warning: "Warning",
  danger:  "Alert",
  primary: "Update",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function initials(sender: string): string {
  const clean = sender.replace(/^@/, "").trim();
  const parts = clean.split(/[\s._-]+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatTimestamp(ts: string | Date): string {
  const date = typeof ts === "string" ? new Date(ts) : ts;
  const diff  = Date.now() - date.getTime();
  const mins  = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days  = Math.floor(diff / 86_400_000);
  if (mins  <  1) return "just now";
  if (mins  < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days  <  7) return `${days}d ago`;
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

function formatTimestampFull(ts: string | Date): string {
  const date = typeof ts === "string" ? new Date(ts) : ts;
  return date.toLocaleString(undefined, {
    weekday: "short", day: "numeric", month: "long",
    year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

// ─── Modal content ────────────────────────────────────────────────────────────

function NotificationDetail({ item }: { item: NotificationItem }) {
  const kind       = item.kind ?? "info";
  const colorToken = kindColorToken[kind];
  const label      = kindLabel[kind];
  const abbr       = initials(item.sender);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

      {/* Sender row */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{
          width:          "44px",
          height:         "44px",
          borderRadius:   "12px",
          background:     `rgb(${colorToken} / 0.12)`,
          border:         `1.5px solid rgb(${colorToken} / 0.25)`,
          display:        "flex",
          alignItems:     "center",
          justifyContent: "center",
          fontSize:       "var(--text-sm)",
          fontWeight:     "var(--fw-bold)",
          color:          `rgb(${colorToken})`,
          flexShrink:     0,
        }}>
          {abbr}
        </div>
        <div>
          <div style={{
            fontSize:   "var(--text-base)",
            fontWeight: "var(--fw-semibold)",
            color:      "rgb(var(--text))",
          }}>
            {item.sender}
          </div>
          <div style={{ fontSize: "var(--text-xs)", color: "rgb(var(--muted))", marginTop: "2px" }}>
            {formatTimestampFull(item.timestamp)}
          </div>
        </div>

        {/* Classification chip */}
        <span style={{
          marginLeft:    "auto",
          display:       "inline-flex",
          alignItems:    "center",
          gap:           "4px",
          fontSize:      "10px",
          fontWeight:    "var(--fw-semibold)",
          color:         `rgb(${colorToken})`,
          background:    `rgb(${colorToken} / 0.1)`,
          border:        `1px solid rgb(${colorToken} / 0.2)`,
          borderRadius:  "9999px",
          padding:       "4px 10px",
          letterSpacing: "0.04em",
          textTransform: "uppercase" as const,
          whiteSpace:    "nowrap",
        }}>
          <span style={{
            width: "5px", height: "5px", borderRadius: "9999px",
            background: `rgb(${colorToken})`, flexShrink: 0,
          }} />
          {label}
        </span>
      </div>

      {/* Divider */}
      <div style={{ height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />

      {/* Message body */}
      <p style={{
        margin:     0,
        fontSize:   "var(--text-base)",
        lineHeight: "var(--lh-normal)",
        color:      "rgb(var(--text))",
      }}>
        {item.message}
      </p>

      {/* Divider */}
      <div style={{ height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />

      {/* Actions area */}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <p style={{
          margin:     0,
          fontSize:   "var(--text-sm)",
          fontWeight: "var(--fw-semibold)",
          color:      "rgb(var(--text))",
        }}>
          Reply
        </p>
        <textarea
          placeholder="Write a response..."
          rows={3}
          style={{
            width:        "100%",
            boxSizing:    "border-box",
            padding:      "10px 12px",
            borderRadius: "10px",
            border:       "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
            background:   "rgb(var(--bg))",
            fontSize:     "var(--text-sm)",
            lineHeight:   "var(--lh-normal)",
            color:        "rgb(var(--text))",
            resize:       "vertical",
            outline:      "none",
            fontFamily:   "inherit",
          }}
        />
      </div>
    </div>
  );
}

// ─── Footer buttons ───────────────────────────────────────────────────────────

function ModalFooter({ onClose, kind }: { onClose: () => void; kind: NotificationKind }) {
  const colorToken = kindColorToken[kind];
  return (
    <>
      <button
        onClick={onClose}
        style={{
          padding:      "8px 18px",
          borderRadius: "10px",
          border:       "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
          background:   "transparent",
          fontSize:     "var(--text-sm)",
          fontWeight:   "var(--fw-medium)",
          color:        "rgb(var(--muted))",
          cursor:       "pointer",
          fontFamily:   "inherit",
        }}
      >
        Dismiss
      </button>
      <button
        style={{
          padding:      "8px 18px",
          borderRadius: "10px",
          border:       "none",
          background:   `rgb(${colorToken})`,
          fontSize:     "var(--text-sm)",
          fontWeight:   "var(--fw-semibold)",
          color:        "rgb(var(--brand-white))",
          cursor:       "pointer",
          fontFamily:   "inherit",
        }}
      >
        Send Reply
      </button>
    </>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function NotificationList({ items, className, showAvatar = true }: Props) {
  const { isOpen, data, open, close } = useModal<NotificationItem>();

  return (
    <>
      <div className={["w-full", className ?? ""].filter(Boolean).join(" ")}>
        <ul className="m-0 list-none p-0">
          {items.map((item, idx) => {
            const isLast     = idx === items.length - 1;
            const kind       = item.kind ?? "info";
            const colorToken = kindColorToken[kind];
            const label      = kindLabel[kind];
            const abbr       = initials(item.sender);
            const timeStr    = formatTimestamp(item.timestamp);

            return (
              <li key={item.id} style={{ position: "relative" }}>
                <div
                  className="table-row-hover"
                  role="button"
                  tabIndex={0}
                  aria-label={`View notification from ${item.sender}`}
                  onClick={() => open(item)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") open(item); }}
                  style={{
                    display:       "flex",
                    alignItems:    "flex-start",
                    gap:           "14px",
                    paddingTop:    "var(--table-row-py)",
                    paddingBottom: "var(--table-row-py)",
                    paddingLeft:   "var(--table-row-px)",
                    paddingRight:  "var(--table-row-px)",
                    borderRadius:  "8px",
                    position:      "relative",
                    transition:    "background 0.15s ease",
                    cursor:        "pointer",
                  }}
                >
                  {/* Unread indicator */}
                  {item.unread ? (
                    <span aria-label="Unread" style={{
                      position:     "absolute",
                      left:         "-2px",
                      top:          "50%",
                      transform:    "translateY(-50%)",
                      width:        "4px",
                      height:       "32px",
                      borderRadius: "9999px",
                      background:   `rgb(${colorToken})`,
                    }} />
                  ) : null}

                  {/* Avatar */}
                  {showAvatar ? (
                    <div aria-hidden="true" style={{
                      flexShrink:     0,
                      width:          "36px",
                      height:         "36px",
                      borderRadius:   "10px",
                      background:     `rgb(${colorToken} / 0.12)`,
                      border:         `1.5px solid rgb(${colorToken} / 0.25)`,
                      display:        "flex",
                      alignItems:     "center",
                      justifyContent: "center",
                      fontSize:       "var(--text-xs)",
                      fontWeight:     "var(--fw-bold)",
                      color:          `rgb(${colorToken})`,
                      letterSpacing:  "0.03em",
                      marginTop:      "1px",
                    }}>
                      {abbr}
                    </div>
                  ) : null}

                  {/* Body */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      display:      "flex",
                      alignItems:   "center",
                      gap:          "8px",
                      marginBottom: "4px",
                      flexWrap:     "wrap",
                    }}>
                      <span style={{
                        fontSize:   "var(--text-sm)",
                        fontWeight: "var(--fw-semibold)",
                        color:      "rgb(var(--text))",
                        lineHeight: "var(--lh-snug)",
                        whiteSpace: "nowrap",
                      }}>
                        {item.sender}
                      </span>

                      <span style={{
                        display:       "inline-flex",
                        alignItems:    "center",
                        gap:           "4px",
                        fontSize:      "10px",
                        fontWeight:    "var(--fw-semibold)",
                        color:         `rgb(${colorToken})`,
                        background:    `rgb(${colorToken} / 0.1)`,
                        border:        `1px solid rgb(${colorToken} / 0.2)`,
                        borderRadius:  "9999px",
                        padding:       "3px 8px",
                        letterSpacing: "0.04em",
                        textTransform: "uppercase" as const,
                        whiteSpace:    "nowrap",
                      }}>
                        <span style={{
                          width: "5px", height: "5px", borderRadius: "9999px",
                          background: `rgb(${colorToken})`, flexShrink: 0,
                        }} />
                        {label}
                      </span>

                      <span style={{
                        marginLeft:         "auto",
                        fontSize:           "var(--text-xs)",
                        color:              "rgb(var(--muted))",
                        whiteSpace:         "nowrap",
                        fontVariantNumeric: "tabular-nums",
                      }}>
                        {timeStr}
                      </span>
                    </div>

                    <p style={{
                      margin:     0,
                      fontSize:   "var(--text-sm)",
                      lineHeight: "var(--lh-normal)",
                      color:      item.unread ? "rgb(var(--text))" : "rgb(var(--muted))",
                      fontWeight: item.unread ? "var(--fw-medium)" : "var(--fw-regular)",
                    }}>
                      {item.message}
                    </p>
                  </div>
                </div>

                {!isLast ? (
                  <div aria-hidden="true" style={{
                    height:     "1px",
                    marginLeft: showAvatar ? "calc(36px + 14px)" : "0px",
                    background: "rgb(var(--divider) / var(--divider-opacity))",
                  }} />
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Modal */}
      {data ? (
        <Modal
          isOpen={isOpen}
          onClose={close}
          title={`From ${data.sender}`}
          size="md"
          footer={<ModalFooter onClose={close} kind={data.kind ?? "info"} />}
        >
          <NotificationDetail item={data} />
        </Modal>
      ) : null}
    </>
  );
}
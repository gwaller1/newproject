"use client";

/* src/components/member/Noticeboard.tsx */
import { useState } from "react";
import type { Notice } from "@/types/club";

const kindConfig = {
  info:    { color: "var(--brand-info)",    icon: "ℹ️"  },
  warning: { color: "var(--brand-warning)", icon: "⚠️" },
  success: { color: "var(--brand-success)", icon: "✅" },
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IE", {
    day: "numeric", month: "long", year: "numeric",
  });
}

function NoticeCard({ notice, defaultOpen = false }: { notice: Notice; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const { color, icon } = kindConfig[notice.kind];

  return (
    <div style={{
      borderRadius: "14px",
      border: `1px solid rgb(${color} / ${notice.pinned ? "0.25" : "0.12"})`,
      background: notice.pinned
        ? `rgb(${color} / 0.04)`
        : "rgb(var(--surface))",
      overflow: "hidden",
      transition: "box-shadow 0.15s ease",
    }}>
      {/* Header row — always visible */}
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          width: "100%", display: "flex", alignItems: "center", gap: "12px",
          padding: "14px 16px", background: "none", border: "none",
          cursor: "pointer", fontFamily: "inherit", textAlign: "left",
        }}
      >
        {/* Kind icon */}
        <span style={{ fontSize: "18px", flexShrink: 0, lineHeight: 1 }}>{icon}</span>

        {/* Title + meta */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <span style={{
              fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
              color: "rgb(var(--text))",
            }}>
              {notice.title}
            </span>
            {notice.pinned && (
              <span style={{
                fontSize: "9px", fontWeight: "var(--fw-bold)",
                color: `rgb(${color})`,
                background: `rgb(${color} / 0.1)`,
                border: `1px solid rgb(${color} / 0.2)`,
                borderRadius: "9999px", padding: "2px 7px",
                letterSpacing: "0.06em", textTransform: "uppercase",
              }}>
                Pinned
              </span>
            )}
          </div>
          <p style={{ margin: "2px 0 0", fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
            {fmtDate(notice.postedAt)} · {notice.author}
          </p>
        </div>

        {/* Chevron */}
        <span style={{
          fontSize: "12px", color: "rgb(var(--muted))", flexShrink: 0,
          transform: open ? "rotate(180deg)" : "rotate(0deg)",
          transition: "transform 0.2s ease",
        }}>
          ▼
        </span>
      </button>

      {/* Body — shown when expanded */}
      {open && (
        <div style={{
          padding: "0 16px 16px 46px",
          fontSize: "var(--text-sm)", color: "rgb(var(--muted))",
          lineHeight: "var(--lh-normal)",
          borderTop: `1px solid rgb(${color} / 0.1)`,
          paddingTop: "12px",
        }}>
          {notice.body}
        </div>
      )}
    </div>
  );
}

export function Noticeboard({ notices }: { notices: Notice[] }) {
  const pinned   = notices.filter((n) => n.pinned);
  const unpinned = notices.filter((n) => !n.pinned);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>

      {/* Section header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
        <div>
          <h2 style={{ margin: "0 0 4px", fontSize: "var(--text-2xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
            Noticeboard
          </h2>
          <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
            Latest updates and announcements from the club
          </p>
        </div>

      </div>

      {/* Pinned notices */}
      {pinned.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {pinned.map((n) => (
            <NoticeCard key={n.id} notice={n} defaultOpen />
          ))}
        </div>
      )}

      {/* Separator */}
      {pinned.length > 0 && unpinned.length > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ flex: 1, height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />
          <span style={{ fontSize: "var(--text-xs)", color: "rgb(var(--muted))", whiteSpace: "nowrap" }}>
            Earlier notices
          </span>
          <div style={{ flex: 1, height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />
        </div>
      )}

      {/* Older notices */}
      {unpinned.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {unpinned.map((n) => (
            <NoticeCard key={n.id} notice={n} />
          ))}
        </div>
      )}
    </div>
  );
}
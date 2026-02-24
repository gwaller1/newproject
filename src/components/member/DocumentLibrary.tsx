"use client";

/* src/components/member/DocumentLibrary.tsx */
import { useState } from "react";
import type { ClubDocument } from "@/data/clubInfo";

const CATEGORY_CONFIG: Record<ClubDocument["category"], { label: string; icon: string; color: string }> = {
  governance:   { label: "Governance",   icon: "🏛️", color: "var(--brand-primary)"   },
  safeguarding: { label: "Safeguarding", icon: "🛡️", color: "var(--brand-warning)"   },
  finance:      { label: "Finance",      icon: "💰", color: "var(--brand-success)"   },
  forms:        { label: "Forms",        icon: "📝", color: "var(--brand-info)"      },
  other:        { label: "Other",        icon: "📎", color: "var(--brand-secondary)" },
};

const FILE_ICON: Record<ClubDocument["fileType"], string> = {
  pdf:  "📄",
  docx: "📝",
  xlsx: "📊",
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IE", {
    day: "numeric", month: "short", year: "numeric",
  });
}

export function DocumentLibrary({ documents }: { documents: ClubDocument[] }) {
  const [activeCategory, setActiveCategory] = useState<ClubDocument["category"] | "all">("all");

  const categories = Object.keys(CATEGORY_CONFIG) as ClubDocument["category"][];

  const filtered = documents.filter(
    (d) => activeCategory === "all" || d.category === activeCategory
  );

  // Group filtered docs by category for display
  const grouped = filtered.reduce<Record<string, ClubDocument[]>>((acc, doc) => {
    const key = doc.category;
    if (!acc[key]) acc[key] = [];
    acc[key].push(doc);
    return acc;
  }, {});

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
        <div>
          <h2 style={{ margin: "0 0 4px", fontSize: "var(--text-2xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
            Documents
          </h2>
          <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
            Club policies, forms, and official documents
          </p>
        </div>

      </div>

      {/* Category filter */}
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
        <button
          onClick={() => setActiveCategory("all")}
          style={{
            padding: "7px 14px", borderRadius: "8px", border: "1px solid",
            borderColor: activeCategory === "all" ? "rgb(var(--brand-primary) / 0.2)" : "transparent",
            background:  activeCategory === "all" ? "rgb(var(--brand-primary) / 0.08)" : "rgb(var(--brand-dark) / 0.04)",
            color:       activeCategory === "all" ? "rgb(var(--brand-primary))"         : "rgb(var(--muted))",
            fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
            cursor: "pointer", fontFamily: "inherit",
          }}
        >
          All ({documents.length})
        </button>
        {categories.map((cat) => {
          const count  = documents.filter((d) => d.category === cat).length;
          const config = CATEGORY_CONFIG[cat];
          if (count === 0) return null;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: "7px 14px", borderRadius: "8px", border: "1px solid",
                borderColor: activeCategory === cat ? `rgb(${config.color} / 0.25)` : "transparent",
                background:  activeCategory === cat ? `rgb(${config.color} / 0.08)` : "rgb(var(--brand-dark) / 0.04)",
                color:       activeCategory === cat ? `rgb(${config.color})`         : "rgb(var(--muted))",
                fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
                cursor: "pointer", fontFamily: "inherit",
                display: "flex", alignItems: "center", gap: "5px",
              }}
            >
              <span>{config.icon}</span>
              {config.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Document groups */}
      {Object.entries(grouped).map(([category, docs]) => {
        const config = CATEGORY_CONFIG[category as ClubDocument["category"]];
        return (
          <div key={category}>
            {/* Group label (only when showing all) */}
            {activeCategory === "all" && (
              <div style={{
                display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px",
              }}>
                <span style={{ fontSize: "16px" }}>{config.icon}</span>
                <span style={{
                  fontSize: "var(--text-xs)", fontWeight: "var(--fw-bold)",
                  color: `rgb(${config.color})`,
                  textTransform: "uppercase", letterSpacing: "0.06em",
                }}>
                  {config.label}
                </span>
                <div style={{ flex: 1, height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {docs.map((doc) => (
                <div key={doc.id} style={{
                  display: "flex", alignItems: "center", gap: "14px",
                  padding: "14px 16px", borderRadius: "12px",
                  background: "rgb(var(--surface))",
                  border: "1px solid rgb(var(--divider) / var(--divider-opacity))",
                }}>
                  {/* File type icon */}
                  <div style={{
                    width: "40px", height: "40px", borderRadius: "10px", flexShrink: 0,
                    background: `rgb(${config.color} / 0.08)`,
                    border: `1px solid rgb(${config.color} / 0.15)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "18px",
                  }}>
                    {FILE_ICON[doc.fileType]}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: "0 0 2px", fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
                      {doc.title}
                    </p>
                    <p style={{ margin: "0 0 4px", fontSize: "var(--text-xs)", color: "rgb(var(--muted))", lineHeight: "var(--lh-normal)" }}>
                      {doc.description}
                    </p>
                    <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                      {doc.fileType.toUpperCase()} · {doc.fileSize} · Updated {fmtDate(doc.uploadedAt)}
                    </p>
                  </div>

                  {/* Download button */}
                  <a
                    href={doc.downloadUrl}
                    download
                    style={{
                      flexShrink: 0,
                      padding: "7px 14px", borderRadius: "8px",
                      border: `1px solid rgb(${config.color} / 0.2)`,
                      background: `rgb(${config.color} / 0.06)`,
                      color: `rgb(${config.color})`,
                      fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
                      textDecoration: "none", whiteSpace: "nowrap",
                      display: "flex", alignItems: "center", gap: "5px",
                    }}
                  >
                    ↓ Download
                  </a>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
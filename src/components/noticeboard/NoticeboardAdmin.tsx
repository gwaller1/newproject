"use client";

/* src/components/noticeboard/NoticeboardAdmin.tsx */
import { useState, type FormEvent } from "react";
import type { Notice, NoticeKind } from "@/types/club";
import { Modal } from "@/components/Modal";
import { useModal } from "@/hooks/useModal";

type Props = {
  notices:    Notice[];
  onChange:   (notices: Notice[]) => void;
};

const kindConfig: Record<NoticeKind, { label: string; color: string; icon: string }> = {
  info:    { label: "Info",    color: "var(--brand-info)",    icon: "ℹ️"  },
  warning: { label: "Warning", color: "var(--brand-warning)", icon: "⚠️" },
  success: { label: "Success", color: "var(--brand-success)", icon: "✅" },
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IE", {
    day: "numeric", month: "short", year: "numeric",
  });
}

const inputStyle = {
  width: "100%", boxSizing: "border-box" as const,
  padding: "9px 12px", borderRadius: "10px",
  border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
  background: "rgb(var(--bg))", fontSize: "var(--text-sm)",
  color: "rgb(var(--text))", outline: "none", fontFamily: "inherit",
};

const labelStyle = {
  display: "block" as const, marginBottom: "6px",
  fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)" as const,
  color: "rgb(var(--muted))", textTransform: "uppercase" as const, letterSpacing: "0.06em",
};

// ─── Notice form (create + edit) ──────────────────────────────────────────────

function NoticeForm({
  initial,
  onSave,
  onClose,
}: {
  initial?: Notice;
  onSave:   (n: Omit<Notice, "id" | "postedAt">) => void;
  onClose:  () => void;
}) {
  const [title,  setTitle]  = useState(initial?.title  ?? "");
  const [body,   setBody]   = useState(initial?.body   ?? "");
  const [kind,   setKind]   = useState<NoticeKind>(initial?.kind   ?? "info");
  const [pinned, setPinned] = useState(initial?.pinned ?? false);
  const [author, setAuthor] = useState(initial?.author ?? "");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 300));
    onSave({ title, body, kind, pinned, author });
    setLoading(false);
    onClose();
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      <div>
        <label style={labelStyle}>Title</label>
        <input
          type="text" required value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Notice title…"
          style={inputStyle}
        />
      </div>

      <div>
        <label style={labelStyle}>Body</label>
        <textarea
          required value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Notice content…"
          rows={4}
          style={{ ...inputStyle, resize: "vertical" }}
        />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <div>
          <label style={labelStyle}>Kind</label>
          <div style={{ display: "flex", gap: "6px" }}>
            {(Object.entries(kindConfig) as [NoticeKind, typeof kindConfig[NoticeKind]][]).map(([k, { label, color, icon }]) => (
              <button
                key={k} type="button"
                onClick={() => setKind(k)}
                style={{
                  flex: 1, padding: "8px 4px", borderRadius: "9px",
                  border: "1px solid",
                  borderColor: kind === k ? `rgb(${color} / 0.3)` : "rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
                  background: kind === k ? `rgb(${color} / 0.08)` : "transparent",
                  color: kind === k ? `rgb(${color})` : "rgb(var(--muted))",
                  fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
                  cursor: "pointer", fontFamily: "inherit",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: "3px",
                }}
              >
                <span style={{ fontSize: "16px" }}>{icon}</span>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label style={labelStyle}>Author</label>
          <input
            type="text" value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Your name"
            style={inputStyle}
          />
        </div>
      </div>

      {/* Pinned toggle */}
      <label style={{
        display: "flex", alignItems: "center", gap: "10px", cursor: "pointer",
        padding: "10px 14px", borderRadius: "10px",
        background: pinned ? "rgb(var(--brand-primary) / 0.05)" : "rgb(var(--brand-dark) / 0.03)",
        border: `1px solid ${pinned ? "rgb(var(--brand-primary) / 0.2)" : "rgb(var(--divider) / var(--divider-opacity))"}`,
      }}>
        <input
          type="checkbox" checked={pinned}
          onChange={(e) => setPinned(e.target.checked)}
          style={{ accentColor: "rgb(var(--brand-primary))", width: "16px", height: "16px" }}
        />
        <span style={{ fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)", color: "rgb(var(--text))" }}>
          📌 Pin this notice
        </span>
        <span style={{ marginLeft: "auto", fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
          Pinned notices appear expanded at the top
        </span>
      </label>

      <div style={{
        display: "flex", gap: "10px", justifyContent: "flex-end",
        paddingTop: "8px", borderTop: "1px solid rgb(var(--divider) / var(--divider-opacity))",
      }}>
        <button type="button" onClick={onClose} style={{
          padding: "9px 18px", borderRadius: "10px", cursor: "pointer",
          fontFamily: "inherit", fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)",
          border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
          background: "transparent", color: "rgb(var(--muted))",
        }}>Cancel</button>
        <button type="submit" disabled={loading} style={{
          padding: "9px 20px", borderRadius: "10px", border: "none",
          background: loading ? "rgb(var(--brand-dark) / 0.1)" : "rgb(var(--brand-primary))",
          color: loading ? "rgb(var(--muted))" : "rgb(var(--brand-white))",
          fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
          cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit",
          display: "flex", alignItems: "center", gap: "8px",
        }}>
          {loading && <span style={{ width: "13px", height: "13px", borderRadius: "50%", border: "2px solid rgb(var(--muted) / 0.3)", borderTopColor: "rgb(var(--muted))", animation: "spin 0.7s linear infinite", display: "inline-block" }} />}
          {loading ? "Saving…" : initial ? "Save Changes" : "Post Notice"}
        </button>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </form>
  );
}

// ─── Main admin component ─────────────────────────────────────────────────────

export function NoticeboardAdmin({ notices, onChange }: Props) {
  const createModal = useModal();
  const editModal   = useModal<Notice>();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  function handleCreate(data: Omit<Notice, "id" | "postedAt">) {
    const newNotice: Notice = {
      ...data,
      id:       `n-${Date.now()}`,
      postedAt: new Date().toISOString(),
    };
    onChange([newNotice, ...notices]);
  }

  function handleEdit(id: string, data: Omit<Notice, "id" | "postedAt">) {
    onChange(notices.map((n) => n.id === id ? { ...n, ...data } : n));
  }

  function handleDelete(id: string) {
    onChange(notices.filter((n) => n.id !== id));
    setConfirmDeleteId(null);
  }

  function togglePin(id: string) {
    onChange(notices.map((n) => n.id === id ? { ...n, pinned: !n.pinned } : n));
  }

  const pinned   = notices.filter((n) => n.pinned);
  const unpinned = notices.filter((n) => !n.pinned);

  function NoticeRow({ notice }: { notice: Notice }) {
    const { color, icon } = kindConfig[notice.kind];
    return (
      <div style={{
        display: "flex", alignItems: "flex-start", gap: "14px",
        padding: "14px 16px", borderRadius: "12px",
        background: "rgb(var(--surface))",
        border: `1px solid ${notice.pinned ? `rgb(${color} / 0.2)` : "rgb(var(--divider) / var(--divider-opacity))"}`,
      }}>
        {/* Kind icon */}
        <span style={{ fontSize: "18px", lineHeight: 1, flexShrink: 0, marginTop: "2px" }}>{icon}</span>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px", flexWrap: "wrap" }}>
            <span style={{ fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
              {notice.title}
            </span>
            {notice.pinned && (
              <span style={{
                fontSize: "9px", fontWeight: "var(--fw-bold)",
                color: `rgb(${color})`, background: `rgb(${color} / 0.1)`,
                border: `1px solid rgb(${color} / 0.2)`,
                borderRadius: "9999px", padding: "2px 7px",
                letterSpacing: "0.06em", textTransform: "uppercase",
              }}>📌 Pinned</span>
            )}
            <span style={{
              fontSize: "9px", fontWeight: "var(--fw-semibold)",
              color: `rgb(${color})`, background: `rgb(${color} / 0.08)`,
              border: `1px solid rgb(${color} / 0.15)`,
              borderRadius: "9999px", padding: "2px 7px",
              letterSpacing: "0.04em", textTransform: "uppercase",
            }}>
              {kindConfig[notice.kind].label}
            </span>
          </div>
          <p style={{ margin: "0 0 6px", fontSize: "var(--text-xs)", color: "rgb(var(--muted))", lineHeight: "var(--lh-normal)" }}>
            {notice.body.slice(0, 120)}{notice.body.length > 120 ? "…" : ""}
          </p>
          <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
            Posted {fmtDate(notice.postedAt)}{notice.author ? ` · ${notice.author}` : ""}
          </p>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
          {/* Pin/unpin */}
          <button
            onClick={() => togglePin(notice.id)}
            title={notice.pinned ? "Unpin" : "Pin"}
            style={{
              width: "30px", height: "30px", borderRadius: "8px",
              border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
              background: notice.pinned ? "rgb(var(--brand-primary) / 0.08)" : "transparent",
              color: notice.pinned ? "rgb(var(--brand-primary))" : "rgb(var(--muted))",
              cursor: "pointer", fontFamily: "inherit", fontSize: "13px",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            📌
          </button>

          {/* Edit */}
          <button
            onClick={() => editModal.open(notice)}
            title="Edit"
            style={{
              width: "30px", height: "30px", borderRadius: "8px",
              border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
              background: "transparent", color: "rgb(var(--muted))",
              cursor: "pointer", fontFamily: "inherit", fontSize: "13px",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            ✏️
          </button>

          {/* Delete */}
          <button
            onClick={() => setConfirmDeleteId(notice.id)}
            title="Delete"
            style={{
              width: "30px", height: "30px", borderRadius: "8px",
              border: "1px solid rgb(var(--brand-danger) / 0.15)",
              background: "rgb(var(--brand-danger) / 0.06)",
              color: "rgb(var(--brand-danger))",
              cursor: "pointer", fontFamily: "inherit", fontSize: "13px",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            🗑
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Toolbar */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        marginBottom: "20px", gap: "12px", flexWrap: "wrap",
      }}>
        <div>
          <p style={{ margin: "0 0 2px", fontSize: "var(--text-base)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
            Noticeboard
          </p>
          <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
            {pinned.length} pinned · {unpinned.length} unpinned · {notices.length} total
          </p>
        </div>
        <button onClick={() => createModal.open()} style={{
          padding: "8px 16px", borderRadius: "10px", border: "none",
          background: "rgb(var(--brand-primary))", color: "rgb(var(--brand-white))",
          fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
          cursor: "pointer", fontFamily: "inherit",
          display: "flex", alignItems: "center", gap: "6px",
        }}>
          <span style={{ fontSize: "16px", lineHeight: 1 }}>+</span> Post Notice
        </button>
      </div>

      {/* Pinned section */}
      {pinned.length > 0 && (
        <div style={{ marginBottom: "24px" }}>
          <p style={{ margin: "0 0 10px", fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            📌 Pinned
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {pinned.map((n) => <NoticeRow key={n.id} notice={n} />)}
          </div>
        </div>
      )}

      {/* All other notices */}
      {unpinned.length > 0 && (
        <div>
          <p style={{ margin: "0 0 10px", fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            All Notices
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {unpinned.map((n) => <NoticeRow key={n.id} notice={n} />)}
          </div>
        </div>
      )}

      {notices.length === 0 && (
        <div style={{ padding: "48px 24px", textAlign: "center" }}>
          <p style={{ margin: "0 0 4px", fontSize: "22px" }}>📋</p>
          <p style={{ margin: "0 0 2px", fontSize: "var(--text-base)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>No notices yet</p>
          <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>Post your first notice to get started.</p>
        </div>
      )}

      {/* Create modal */}
      <Modal isOpen={createModal.isOpen} onClose={createModal.close} title="Post Notice">
        <NoticeForm onSave={handleCreate} onClose={createModal.close} />
      </Modal>

      {/* Edit modal */}
      {editModal.data && (
        <Modal isOpen={editModal.isOpen} onClose={editModal.close} title="Edit Notice">
          <NoticeForm
            initial={editModal.data}
            onSave={(data) => handleEdit(editModal.data!.id, data)}
            onClose={editModal.close}
          />
        </Modal>
      )}

      {/* Delete confirmation */}
      {confirmDeleteId && (
        <Modal isOpen onClose={() => setConfirmDeleteId(null)} title="Delete Notice">
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))", lineHeight: "var(--lh-normal)" }}>
              Are you sure you want to delete this notice? This cannot be undone.
            </p>
            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <button onClick={() => setConfirmDeleteId(null)} style={{
                padding: "9px 18px", borderRadius: "10px", cursor: "pointer",
                fontFamily: "inherit", fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)",
                border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
                background: "transparent", color: "rgb(var(--muted))",
              }}>Cancel</button>
              <button onClick={() => handleDelete(confirmDeleteId)} style={{
                padding: "9px 18px", borderRadius: "10px", border: "none",
                background: "rgb(var(--brand-danger))", color: "white",
                fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
                cursor: "pointer", fontFamily: "inherit",
              }}>Delete</button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
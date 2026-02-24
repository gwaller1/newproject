"use client";

/* src/components/documents/DocumentAdmin.tsx */
import { useState, useRef, type FormEvent, type ChangeEvent } from "react";
import type { ClubDocument } from "@/data/clubInfo";
import { Modal } from "@/components/Modal";
import { useModal } from "@/hooks/useModal";

type Props = {
  documents: ClubDocument[];
  onChange:  (docs: ClubDocument[]) => void;
};

type Category = ClubDocument["category"];
type FileType = ClubDocument["fileType"];

const CATEGORY_CONFIG: Record<Category, { label: string; icon: string; color: string }> = {
  governance:   { label: "Governance",   icon: "🏛️", color: "var(--brand-primary)"   },
  safeguarding: { label: "Safeguarding", icon: "🛡️", color: "var(--brand-warning)"   },
  finance:      { label: "Finance",      icon: "💰", color: "var(--brand-success)"   },
  forms:        { label: "Forms",        icon: "📝", color: "var(--brand-info)"      },
  other:        { label: "Other",        icon: "📎", color: "var(--brand-secondary)" },
};

const FILE_ICON: Record<FileType, string> = {
  pdf:  "📄",
  docx: "📝",
  xlsx: "📊",
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IE", {
    day: "numeric", month: "short", year: "numeric",
  });
}

function fmtFileSize(bytes: number): string {
  if (bytes < 1024)        return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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

// ─── Upload form ──────────────────────────────────────────────────────────────

function UploadForm({ onSave, onClose }: { onSave: (doc: ClubDocument) => void; onClose: () => void }) {
  const [title,       setTitle]       = useState("");
  const [description, setDescription] = useState("");
  const [category,    setCategory]    = useState<Category>("governance");
  const [uploadedBy,  setUploadedBy]  = useState("");
  const [file,        setFile]        = useState<File | null>(null);
  const [dragOver,    setDragOver]    = useState(false);
  const [loading,     setLoading]     = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFileChange(f: File | null) {
    if (!f) return;
    setFile(f);
    // Auto-fill title from filename if empty
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "));
  }

  function getFileType(f: File): FileType {
    const ext = f.name.split(".").pop()?.toLowerCase();
    if (ext === "pdf")  return "pdf";
    if (ext === "docx" || ext === "doc") return "docx";
    if (ext === "xlsx" || ext === "xls") return "xlsx";
    return "pdf";
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    // TODO: upload file to storage (S3/R2/Supabase) and get back a real URL
    await new Promise((r) => setTimeout(r, 600));
    const newDoc: ClubDocument = {
      id:          `doc-${Date.now()}`,
      title,
      description,
      category,
      fileSize:    fmtFileSize(file.size),
      fileType:    getFileType(file),
      uploadedAt:  new Date().toISOString(),
      uploadedBy,
      downloadUrl: "#", // replace with real signed URL
    };
    onSave(newDoc);
    setLoading(false);
    onClose();
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* Drop zone */}
      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFileChange(e.dataTransfer.files[0] ?? null); }}
        style={{
          border: `2px dashed ${dragOver ? "rgb(var(--brand-primary))" : "rgb(var(--divider) / calc(var(--divider-opacity) * 3))"}`,
          borderRadius: "12px", padding: "28px 16px", textAlign: "center",
          background: dragOver ? "rgb(var(--brand-primary) / 0.04)" : "rgb(var(--brand-dark) / 0.02)",
          cursor: "pointer", transition: "all 0.15s ease",
        }}
      >
        <input
          ref={fileRef} type="file"
          accept=".pdf,.doc,.docx,.xls,.xlsx"
          style={{ display: "none" }}
          onChange={(e: ChangeEvent<HTMLInputElement>) => handleFileChange(e.target.files?.[0] ?? null)}
        />
        {file ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
            <span style={{ fontSize: "28px" }}>{FILE_ICON[getFileType(file)]}</span>
            <span style={{ fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
              {file.name}
            </span>
            <span style={{ fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
              {fmtFileSize(file.size)} · Click to change
            </span>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
            <span style={{ fontSize: "28px" }}>📁</span>
            <span style={{ fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
              Drop a file here or click to browse
            </span>
            <span style={{ fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
              PDF, Word, or Excel · Max 20 MB
            </span>
          </div>
        )}
      </div>

      {/* Title */}
      <div>
        <label style={labelStyle}>Title</label>
        <input
          type="text" required value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Club Constitution 2024"
          style={inputStyle}
        />
      </div>

      {/* Description */}
      <div>
        <label style={labelStyle}>Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description of this document…"
          rows={2}
          style={{ ...inputStyle, resize: "vertical" }}
        />
      </div>

      {/* Category + uploaded by */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <div>
          <label style={labelStyle}>Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            style={{ ...inputStyle, appearance: "none" as const }}
          >
            {(Object.entries(CATEGORY_CONFIG) as [Category, typeof CATEGORY_CONFIG[Category]][]).map(([k, { label, icon }]) => (
              <option key={k} value={k}>{icon} {label}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Uploaded By</label>
          <input
            type="text" value={uploadedBy}
            onChange={(e) => setUploadedBy(e.target.value)}
            placeholder="Your name"
            style={inputStyle}
          />
        </div>
      </div>

      {/* Storage notice */}
      <p style={{
        margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))",
        padding: "8px 12px", borderRadius: "8px",
        background: "rgb(var(--brand-dark) / 0.03)",
        border: "1px solid rgb(var(--divider) / var(--divider-opacity))",
      }}>
        💡 File storage is a stub — connect a provider (Supabase Storage, S3, Cloudflare R2) to enable real uploads.
      </p>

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
        <button type="submit" disabled={!file || loading} style={{
          padding: "9px 20px", borderRadius: "10px", border: "none",
          background: !file || loading ? "rgb(var(--brand-dark) / 0.1)" : "rgb(var(--brand-primary))",
          color: !file || loading ? "rgb(var(--muted))" : "rgb(var(--brand-white))",
          fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
          cursor: !file || loading ? "not-allowed" : "pointer", fontFamily: "inherit",
          display: "flex", alignItems: "center", gap: "8px",
        }}>
          {loading && <span style={{ width: "13px", height: "13px", borderRadius: "50%", border: "2px solid rgb(var(--muted) / 0.3)", borderTopColor: "rgb(var(--muted))", animation: "spin 0.7s linear infinite", display: "inline-block" }} />}
          {loading ? "Uploading…" : "Upload Document"}
        </button>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </form>
  );
}

// ─── Main admin component ─────────────────────────────────────────────────────

export function DocumentAdmin({ documents, onChange }: Props) {
  const [activeCategory, setActiveCategory] = useState<Category | "all">("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const uploadModal = useModal();

  function handleUpload(doc: ClubDocument) {
    onChange([doc, ...documents]);
  }

  function handleDelete(id: string) {
    onChange(documents.filter((d) => d.id !== id));
    setConfirmDeleteId(null);
  }

  const categories = Object.keys(CATEGORY_CONFIG) as Category[];
  const filtered   = documents.filter((d) => activeCategory === "all" || d.category === activeCategory);
  const grouped    = filtered.reduce<Record<string, ClubDocument[]>>((acc, doc) => {
    if (!acc[doc.category]) acc[doc.category] = [];
    acc[doc.category].push(doc);
    return acc;
  }, {});

  return (
    <>
      {/* Toolbar */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        marginBottom: "20px", gap: "12px", flexWrap: "wrap",
      }}>
        <div>
          <p style={{ margin: "0 0 2px", fontSize: "var(--text-base)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
            Document Library
          </p>
          <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
            {documents.length} document{documents.length !== 1 ? "s" : ""} · click a row to delete
          </p>
        </div>
        <button onClick={() => uploadModal.open()} style={{
          padding: "8px 16px", borderRadius: "10px", border: "none",
          background: "rgb(var(--brand-primary))", color: "rgb(var(--brand-white))",
          fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
          cursor: "pointer", fontFamily: "inherit",
          display: "flex", alignItems: "center", gap: "6px",
        }}>
          <span style={{ fontSize: "16px", lineHeight: 1 }}>+</span> Upload Document
        </button>
      </div>

      {/* Category filters */}
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "24px" }}>
        <button onClick={() => setActiveCategory("all")} style={{
          padding: "7px 14px", borderRadius: "8px", border: "1px solid",
          borderColor: activeCategory === "all" ? "rgb(var(--brand-primary) / 0.2)" : "transparent",
          background:  activeCategory === "all" ? "rgb(var(--brand-primary) / 0.08)" : "rgb(var(--brand-dark) / 0.04)",
          color:       activeCategory === "all" ? "rgb(var(--brand-primary))" : "rgb(var(--muted))",
          fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
          cursor: "pointer", fontFamily: "inherit",
        }}>
          All ({documents.length})
        </button>
        {categories.map((cat) => {
          const count  = documents.filter((d) => d.category === cat).length;
          const config = CATEGORY_CONFIG[cat];
          if (count === 0) return null;
          return (
            <button key={cat} onClick={() => setActiveCategory(cat)} style={{
              padding: "7px 14px", borderRadius: "8px", border: "1px solid",
              borderColor: activeCategory === cat ? `rgb(${config.color} / 0.25)` : "transparent",
              background:  activeCategory === cat ? `rgb(${config.color} / 0.08)` : "rgb(var(--brand-dark) / 0.04)",
              color:       activeCategory === cat ? `rgb(${config.color})` : "rgb(var(--muted))",
              fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
              cursor: "pointer", fontFamily: "inherit",
              display: "flex", alignItems: "center", gap: "5px",
            }}>
              <span>{config.icon}</span>{config.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Document rows grouped by category */}
      <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        {Object.entries(grouped).map(([category, docs]) => {
          const config = CATEGORY_CONFIG[category as Category];
          return (
            <div key={category}>
              {activeCategory === "all" && (
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                  <span style={{ fontSize: "15px" }}>{config.icon}</span>
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: "var(--fw-bold)", color: `rgb(${config.color})`, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    {config.label}
                  </span>
                  <div style={{ flex: 1, height: "1px", background: "rgb(var(--divider) / var(--divider-opacity))" }} />
                </div>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {docs.map((doc) => (
                  <div key={doc.id} style={{
                    display: "flex", alignItems: "center", gap: "14px",
                    padding: "12px 16px", borderRadius: "12px",
                    background: "rgb(var(--surface))",
                    border: "1px solid rgb(var(--divider) / var(--divider-opacity))",
                  }}>
                    {/* File icon */}
                    <div style={{
                      width: "38px", height: "38px", borderRadius: "9px", flexShrink: 0,
                      background: `rgb(${config.color} / 0.08)`,
                      border: `1px solid rgb(${config.color} / 0.15)`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "16px",
                    }}>
                      {FILE_ICON[doc.fileType]}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: "0 0 1px", fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
                        {doc.title}
                      </p>
                      <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
                        {doc.fileType.toUpperCase()} · {doc.fileSize} · {fmtDate(doc.uploadedAt)}
                        {doc.uploadedBy && ` · ${doc.uploadedBy}`}
                      </p>
                    </div>

                    {/* Actions */}
                    <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                      <a
                        href={doc.downloadUrl}
                        download
                        style={{
                          padding: "6px 12px", borderRadius: "8px",
                          border: `1px solid rgb(${config.color} / 0.2)`,
                          background: `rgb(${config.color} / 0.06)`,
                          color: `rgb(${config.color})`,
                          fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
                          textDecoration: "none", whiteSpace: "nowrap",
                          display: "flex", alignItems: "center", gap: "4px",
                        }}
                      >
                        ↓ Download
                      </a>
                      <button
                        onClick={() => setConfirmDeleteId(doc.id)}
                        title="Delete"
                        style={{
                          width: "30px", height: "30px", borderRadius: "8px",
                          border: "1px solid rgb(var(--brand-danger) / 0.15)",
                          background: "rgb(var(--brand-danger) / 0.06)",
                          color: "rgb(var(--brand-danger))",
                          cursor: "pointer", fontFamily: "inherit",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: "13px",
                        }}
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {documents.length === 0 && (
          <div style={{ padding: "48px 24px", textAlign: "center" }}>
            <p style={{ margin: "0 0 4px", fontSize: "22px" }}>📁</p>
            <p style={{ margin: "0 0 2px", fontSize: "var(--text-base)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
              No documents yet
            </p>
            <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
              Upload your first document to get started.
            </p>
          </div>
        )}
      </div>

      {/* Upload modal */}
      <Modal isOpen={uploadModal.isOpen} onClose={uploadModal.close} title="Upload Document">
        <UploadForm onSave={handleUpload} onClose={uploadModal.close} />
      </Modal>

      {/* Delete confirmation */}
      {confirmDeleteId && (
        <Modal isOpen onClose={() => setConfirmDeleteId(null)} title="Delete Document">
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))", lineHeight: "var(--lh-normal)" }}>
              Are you sure you want to delete <strong>{documents.find(d => d.id === confirmDeleteId)?.title}</strong>? This cannot be undone.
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
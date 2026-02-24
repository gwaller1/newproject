"use client";

/* src/components/events/EventForm.tsx */
import { useState, useRef, useCallback } from "react";
import type { EventStatus } from "@/types/club";

type Props = { onClose: () => void };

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
  color: "rgb(var(--muted))", textTransform: "uppercase" as const,
  letterSpacing: "0.06em",
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      {children}
    </div>
  );
}

// ─── Image uploader ───────────────────────────────────────────────────────────

function ImageUploader({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function readFile(file: File) {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => onChange(e.target?.result as string);
    reader.readAsDataURL(file);
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) readFile(file);
  }, []);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) readFile(file);
  };

  // ── Preview state ──
  if (value) {
    return (
      <div style={{ position: "relative", borderRadius: "12px", overflow: "hidden", height: "180px" }}>
        <img
          src={value}
          alt="Event image preview"
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
        {/* Dark overlay + controls */}
        <div style={{
          position: "absolute", inset: 0,
          background: "rgb(var(--brand-dark) / 0.35)",
          display: "flex", alignItems: "center", justifyContent: "center",
          gap: "10px",
          opacity: 0,
          transition: "opacity 0.15s ease",
        }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.opacity = "1"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.opacity = "0"; }}
        >
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            style={{
              padding: "8px 14px", borderRadius: "8px", border: "none",
              background: "rgb(255 255 255 / 0.9)", color: "rgb(var(--brand-dark))",
              fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
              cursor: "pointer", fontFamily: "inherit",
            }}
          >
            Replace
          </button>
          <button
            type="button"
            onClick={() => onChange(null)}
            style={{
              padding: "8px 14px", borderRadius: "8px", border: "none",
              background: "rgb(var(--brand-danger) / 0.85)", color: "#fff",
              fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)",
              cursor: "pointer", fontFamily: "inherit",
            }}
          >
            Remove
          </button>
        </div>
        <input ref={inputRef} type="file" accept="image/*" onChange={onFileChange} style={{ display: "none" }} />
      </div>
    );
  }

  // ── Drop zone ──
  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      style={{
        height: "140px", borderRadius: "12px", cursor: "pointer",
        border: `2px dashed rgb(var(--brand-primary) / ${dragging ? "0.5" : "0.2"})`,
        background: dragging
          ? "rgb(var(--brand-primary) / 0.06)"
          : "rgb(var(--brand-dark) / 0.02)",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", gap: "8px",
        transition: "all 0.15s ease",
      }}
    >
      <span style={{ fontSize: "28px", lineHeight: 1 }}>🖼️</span>
      <div style={{ textAlign: "center" }}>
        <p style={{ margin: 0, fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--brand-primary))" }}>
          Click to upload or drag & drop
        </p>
        <p style={{ margin: "2px 0 0", fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>
          JPG, PNG, WebP — recommended 1200×600px
        </p>
      </div>
      <input ref={inputRef} type="file" accept="image/*" onChange={onFileChange} style={{ display: "none" }} />
    </div>
  );
}

// ─── Main form ────────────────────────────────────────────────────────────────

export function EventForm({ onClose }: Props) {
  const [status,         setStatus]         = useState<EventStatus>("draft");
  const [memberFree,     setMemberFree]     = useState(false);
  const [nonMemberFree,  setNonMemberFree]  = useState(false);
  const [imageDataUrl,   setImageDataUrl]   = useState<string | null>(null);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

      {/* Event image */}
      <Field label="Event Image">
        <ImageUploader value={imageDataUrl} onChange={setImageDataUrl} />
      </Field>

      <Field label="Event Title">
        <input type="text" placeholder="e.g. Senior League — Round 5" style={inputStyle} />
      </Field>

      <Field label="Description">
        <textarea
          placeholder="Describe the event for members…"
          rows={3}
          style={{ ...inputStyle, resize: "vertical" }}
        />
      </Field>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <Field label="Start Date & Time">
          <input type="datetime-local" style={inputStyle} />
        </Field>
        <Field label="End Date & Time">
          <input type="datetime-local" style={inputStyle} />
        </Field>
      </div>

      <Field label="Location">
        <input type="text" placeholder="e.g. Main Pitch, Sports Hall" style={inputStyle} />
      </Field>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <Field label="Available Places">
          <input type="number" min={1} placeholder="e.g. 60" style={inputStyle} />
        </Field>
        <Field label="Event Type">
          <select style={inputStyle}>
            <option value="">Select type…</option>
            <option value="fixture">Fixture</option>
            <option value="training">Training</option>
            <option value="social">Social</option>
            <option value="agm">AGM / Meeting</option>
            <option value="camp">Camp / Workshop</option>
            <option value="fundraiser">Fundraiser</option>
            <option value="other">Other</option>
          </select>
        </Field>
      </div>

      {/* Pricing */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <Field label="Member Price (€)">
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <input
              type="number" min={0} step={0.01} placeholder="0.00"
              disabled={memberFree}
              style={{ ...inputStyle, opacity: memberFree ? 0.4 : 1 }}
            />
            <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
              <input type="checkbox" checked={memberFree} onChange={(e) => setMemberFree(e.target.checked)} />
              <span style={{ fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>Free for members</span>
            </label>
          </div>
        </Field>
        <Field label="Guest Price (€)">
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <input
              type="number" min={0} step={0.01} placeholder="0.00"
              disabled={nonMemberFree}
              style={{ ...inputStyle, opacity: nonMemberFree ? 0.4 : 1 }}
            />
            <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
              <input type="checkbox" checked={nonMemberFree} onChange={(e) => setNonMemberFree(e.target.checked)} />
              <span style={{ fontSize: "var(--text-xs)", color: "rgb(var(--muted))" }}>Free for guests</span>
            </label>
          </div>
        </Field>
      </div>

      <Field label="Tags (comma separated)">
        <input type="text" placeholder="e.g. senior, home-fixture, league" style={inputStyle} />
      </Field>

      {/* Publish status */}
      <Field label="Publish Status">
        <div style={{ display: "flex", gap: "8px" }}>
          {(["draft", "active"] as EventStatus[]).map((s) => {
            const isActive = s === "active";
            const chosen   = status === s;
            const color    = isActive ? "var(--brand-success)" : "var(--brand-accent2)";
            return (
              <button key={s} type="button" onClick={() => setStatus(s)} style={{
                flex: 1, padding: "9px", borderRadius: "10px", cursor: "pointer",
                fontFamily: "inherit", fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
                border: "1px solid",
                borderColor: chosen ? `rgb(${color} / 0.3)`  : "rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
                background:  chosen ? `rgb(${color} / 0.1)`  : "transparent",
                color:       chosen ? `rgb(${color})`        : "rgb(var(--muted))",
              }}>
                {isActive ? "✓ Publish Now" : "◌ Save as Draft"}
              </button>
            );
          })}
        </div>
      </Field>

      {/* Footer */}
      <div style={{
        display: "flex", justifyContent: "flex-end", gap: "10px",
        paddingTop: "8px",
        borderTop: "1px solid rgb(var(--divider) / var(--divider-opacity))",
      }}>
        <button onClick={onClose} style={{
          padding: "9px 18px", borderRadius: "10px", cursor: "pointer",
          fontFamily: "inherit", fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)",
          border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
          background: "transparent", color: "rgb(var(--muted))",
        }}>
          Cancel
        </button>
        <button style={{
          padding: "9px 18px", borderRadius: "10px", cursor: "pointer",
          fontFamily: "inherit", fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)",
          border: "none",
          background: status === "active" ? "rgb(var(--brand-success))" : "rgb(var(--brand-primary))",
          color: "rgb(var(--brand-white))",
        }}>
          {status === "active" ? "Publish Event" : "Save Draft"}
        </button>
      </div>
    </div>
  );
}
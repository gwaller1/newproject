"use client";

/* src/components/Modal.tsx */
import { useEffect, useCallback, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

type ModalSize = "sm" | "md" | "lg" | "xl";

type Props = {
  isOpen:     boolean;
  onClose:    () => void;
  title?:     ReactNode;
  children:   ReactNode;
  size?:      ModalSize;
  footer?:    ReactNode;
  /** Hides the × close button — use for forced interactions like ReAuthModal */
  hideClose?: boolean;
};

export function Modal({ isOpen, onClose, title, children, size = "md", footer, hideClose = false }: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      // Don't allow Escape to dismiss if hideClose is set
      if (e.key === "Escape" && !hideClose) onClose();
    },
    [onClose, hideClose]
  );

  useEffect(() => {
    if (!isOpen) return;
    document.addEventListener("keydown", handleKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, handleKey]);

  if (!mounted || !isOpen) return null;

  return createPortal(
    <>
      {/* Backdrop — not clickable when hideClose is set */}
      <div
        aria-hidden="true"
        onClick={hideClose ? undefined : onClose}
        style={{
          position:       "fixed",
          inset:          0,
          zIndex:         9998,
          background:     "rgb(var(--brand-dark) / 0.45)",
          backdropFilter: "blur(4px)",
          animation:      "modalFadeIn 0.2s ease",
          cursor:         hideClose ? "default" : "pointer",
        }}
      />

      {/* Dialog panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "modal-title" : undefined}
        style={{
          position:       "fixed",
          inset:          "12px",
          zIndex:         9999,
          display:        "flex",
          alignItems:     "stretch",
          justifyContent: "stretch",
          pointerEvents:  "none",
        }}
      >
        <div
          style={{
            pointerEvents: "auto",
            width:         "100%",
            height:        "100%",
            display:       "flex",
            flexDirection: "column",
            background:    "rgb(var(--surface))",
            borderRadius:  "var(--card-radius)",
            boxShadow:     "0 24px 80px rgb(var(--brand-dark) / 0.25), 0 0 0 1px rgb(var(--card-border) / 0.08)",
            animation:     "modalSlideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
            overflow:      "hidden",
          }}
        >
          {/* Header */}
          <div style={{
            display:        "flex",
            alignItems:     "center",
            justifyContent: "space-between",
            padding:        "20px 24px 16px",
            borderBottom:   "1px solid rgb(var(--divider) / var(--divider-opacity))",
            flexShrink:     0,
            gap:            "16px",
          }}>
            {title ? (
              <h2 id="modal-title" style={{
                margin:     0,
                fontSize:   "var(--text-lg)",
                fontWeight: "var(--fw-semibold)",
                lineHeight: "var(--lh-snug)",
                color:      "rgb(var(--text))",
              }}>
                {title}
              </h2>
            ) : <div />}

            {/* Close button — hidden when hideClose is true */}
            {!hideClose && (
              <button
                onClick={onClose}
                aria-label="Close"
                style={{
                  flexShrink:     0,
                  display:        "flex",
                  alignItems:     "center",
                  justifyContent: "center",
                  width:          "32px",
                  height:         "32px",
                  borderRadius:   "8px",
                  border:         "none",
                  cursor:         "pointer",
                  background:     "rgb(var(--brand-dark) / 0.06)",
                  color:          "rgb(var(--muted))",
                  transition:     "background 0.15s ease, color 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  const b = e.currentTarget as HTMLButtonElement;
                  b.style.background = "rgb(var(--brand-danger) / 0.1)";
                  b.style.color      = "rgb(var(--brand-danger))";
                }}
                onMouseLeave={(e) => {
                  const b = e.currentTarget as HTMLButtonElement;
                  b.style.background = "rgb(var(--brand-dark) / 0.06)";
                  b.style.color      = "rgb(var(--muted))";
                }}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <line x1="1" y1="1" x2="13" y2="13" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                  <line x1="13" y1="1" x2="1"  y2="13" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                </svg>
              </button>
            )}
          </div>

          {/* Scrollable body */}
          <div style={{
            flex:           1,
            overflowY:      "auto",
            padding:        "24px",
            scrollbarWidth: "thin",
            scrollbarColor: "rgb(var(--brand-dark) / 0.15) transparent",
          }}>
            {children}
          </div>

          {/* Footer */}
          {footer ? (
            <div style={{
              flexShrink:     0,
              padding:        "16px 24px",
              borderTop:      "1px solid rgb(var(--divider) / var(--divider-opacity))",
              display:        "flex",
              justifyContent: "flex-end",
              gap:            "10px",
            }}>
              {footer}
            </div>
          ) : null}
        </div>
      </div>

      <style>{`
        @keyframes modalFadeIn {
          from { opacity: 0 }
          to   { opacity: 1 }
        }
        @keyframes modalSlideUp {
          from { opacity: 0; transform: translateY(16px) scale(0.98) }
          to   { opacity: 1; transform: translateY(0)    scale(1)    }
        }
      `}</style>
    </>,
    document.body
  );
}
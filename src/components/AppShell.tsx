"use client";

/* src/components/AppShell.tsx */
import { useState, useEffect, useCallback, type ReactNode } from "react";

type Props = {
  children:       ReactNode;
  sidebarContent?: ReactNode;
  sidebarTitle?:  string;
  /** Rendered in the header right-side controls (e.g. ProfileMenu).
   *  Falls back to the hardcoded JD placeholder if omitted. */
  headerRight?:   ReactNode;
};

export function AppShell({
  children,
  sidebarContent,
  sidebarTitle = "Details",
  headerRight,
}: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isWide, setIsWide] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1280px)");
    const update = (e: MediaQueryListEvent | MediaQueryList) => {
      setIsWide(e.matches);
      if (e.matches) setSidebarOpen(false);
    };
    update(mql);
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);

  const closeSidebar  = useCallback(() => setSidebarOpen(false), []);
  const toggleSidebar = useCallback(() => setSidebarOpen((v) => !v), []);

  const SIDEBAR_W = 280;
  const HEADER_H  = 56;

  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>

      {/* ── Header ── */}
      <header
        style={{
          position:     "sticky",
          top:          0,
          zIndex:       40,
          height:       `${HEADER_H}px`,
          background:   "rgb(var(--surface))",
          boxShadow:    "0 1px 0 rgb(var(--divider) / var(--divider-opacity))",
          display:      "flex",
          alignItems:   "center",
          paddingLeft:  "var(--container-pad)",
          paddingRight: "var(--container-pad)",
          gap:          "24px",
        }}
      >
        {/* Wordmark */}
        <a
          href="#"
          style={{
            flexShrink:     0,
            fontWeight:     "var(--fw-bold)",
            fontSize:       "var(--text-base)",
            color:          "rgb(var(--text))",
            textDecoration: "none",
            letterSpacing:  "-0.02em",
          }}
        >
          <span style={{ color: "rgb(var(--brand-primary))" }}>●</span>
          {" "}newproject
        </a>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Right-side controls */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>

          {/* Sidebar toggle */}
          {sidebarContent ? (
            <button
              onClick={toggleSidebar}
              aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
              aria-expanded={sidebarOpen || isWide}
              style={{
                display:        "flex",
                alignItems:     "center",
                justifyContent: "center",
                width:          "36px",
                height:         "36px",
                borderRadius:   "10px",
                border:         "none",
                cursor:         "pointer",
                background:     (sidebarOpen || isWide)
                  ? "rgb(var(--brand-primary) / 0.1)"
                  : "rgb(var(--brand-dark) / 0.06)",
                color:          (sidebarOpen || isWide)
                  ? "rgb(var(--brand-primary))"
                  : "rgb(var(--muted))",
                transition:     "background 0.15s ease, color 0.15s ease",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <rect x="1" y="1" width="16" height="16" rx="3"
                  stroke="currentColor" strokeWidth="1.5" fill="none" />
                <line x1="12" y1="1" x2="12" y2="17"
                  stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
          ) : null}

          {/* headerRight slot — pass <ProfileMenu /> from page.tsx.
              Falls back to the placeholder avatar if nothing provided. */}
          {headerRight ?? (
            <div
              aria-hidden="true"
              style={{
                width:          "32px",
                height:         "32px",
                borderRadius:   "10px",
                background:     "rgb(var(--brand-primary) / 0.12)",
                border:         "1.5px solid rgb(var(--brand-primary) / 0.2)",
                display:        "flex",
                alignItems:     "center",
                justifyContent: "center",
                fontSize:       "11px",
                fontWeight:     "var(--fw-bold)",
                color:          "rgb(var(--brand-primary))",
              }}
            >
              JD
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            className="flex md:hidden"
            aria-label="Open menu"
            style={{
              alignItems:     "center",
              justifyContent: "center",
              width:          "36px",
              height:         "36px",
              borderRadius:   "10px",
              border:         "none",
              cursor:         "pointer",
              background:     "rgb(var(--brand-dark) / 0.06)",
              color:          "rgb(var(--muted))",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <line x1="2" y1="5"  x2="16" y2="5"  stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="2" y1="9"  x2="16" y2="9"  stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="2" y1="13" x2="16" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </header>

      {/* ── Body ── */}
      <div style={{ flex: 1, display: "flex", position: "relative", overflow: "hidden" }}>

        <main
          style={{
            flex:        1,
            overflowY:   "auto",
            minWidth:    0,
            marginRight: isWide && sidebarContent ? `${SIDEBAR_W}px` : 0,
            transition:  "margin-right 0.3s cubic-bezier(0.4,0,0.2,1)",
          }}
        >
          {children}
        </main>

        {/* Backdrop */}
        {sidebarContent && !isWide && sidebarOpen ? (
          <div
            aria-hidden="true"
            onClick={closeSidebar}
            style={{
              position:       "fixed",
              inset:          0,
              zIndex:         29,
              background:     "rgb(var(--brand-dark) / 0.35)",
              backdropFilter: "blur(2px)",
              animation:      "fadeIn 0.2s ease",
            }}
          />
        ) : null}

        {/* Sidebar */}
        {sidebarContent ? (
          <aside
            aria-label="Sidebar"
            style={{
              position:      "fixed",
              top:           `${HEADER_H}px`,
              right:         0,
              bottom:        0,
              width:         `${SIDEBAR_W}px`,
              zIndex:        30,
              background:    "rgb(var(--surface))",
              boxShadow:     isWide
                ? "-1px 0 0 rgb(var(--divider) / var(--divider-opacity))"
                : "-8px 0 32px rgb(var(--brand-dark) / 0.12)",
              display:       "flex",
              flexDirection: "column",
              transform:     (isWide || sidebarOpen) ? "translateX(0)" : "translateX(100%)",
              transition:    "transform 0.3s cubic-bezier(0.4,0,0.2,1)",
              willChange:    "transform",
            }}
          >
            <div
              style={{
                display:        "flex",
                alignItems:     "center",
                justifyContent: "space-between",
                padding:        "16px 20px",
                borderBottom:   "1px solid rgb(var(--divider) / var(--divider-opacity))",
                flexShrink:     0,
              }}
            >
              <span style={{ fontSize: "var(--text-sm)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
                {sidebarTitle}
              </span>
              {!isWide ? (
                <button
                  onClick={closeSidebar}
                  aria-label="Close sidebar"
                  style={{
                    display:        "flex",
                    alignItems:     "center",
                    justifyContent: "center",
                    width:          "28px",
                    height:         "28px",
                    borderRadius:   "8px",
                    border:         "none",
                    cursor:         "pointer",
                    background:     "rgb(var(--brand-dark) / 0.06)",
                    color:          "rgb(var(--muted))",
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <line x1="1" y1="1" x2="13" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    <line x1="13" y1="1" x2="1"  y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>
              ) : null}
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
              {sidebarContent}
            </div>
          </aside>
        ) : null}
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
      `}</style>
    </div>
  );
}
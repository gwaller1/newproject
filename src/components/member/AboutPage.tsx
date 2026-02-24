"use client";

/* src/components/member/AboutPage.tsx */
import { HISTORY, COMMITTEE, CLUB_INFO } from "@/data/clubInfo";

function initials(name: string) {
  return name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
}

export function AboutPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "60px" }}>

      {/* ── Hero ── */}
      <section style={{ textAlign: "center", padding: "16px 0 8px" }}>
        <div style={{
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          width: "72px", height: "72px", borderRadius: "20px",
          background: "rgb(var(--brand-primary))", marginBottom: "20px",
          fontSize: "32px", fontWeight: "var(--fw-bold)", color: "white",
        }}>
          C
        </div>
        <h1 style={{ margin: "0 0 8px", fontSize: "clamp(28px, 5vw, 40px)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))", lineHeight: "1.1" }}>
          {CLUB_INFO.name}
        </h1>
        <p style={{ margin: 0, fontSize: "var(--text-base)", color: "rgb(var(--muted))" }}>
          {CLUB_INFO.tagline}
        </p>
      </section>

      {/* ── History timeline ── */}
      <section>
        <h2 style={{ margin: "0 0 32px", fontSize: "var(--text-2xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
          Our History
        </h2>

        <div style={{ position: "relative", paddingLeft: "32px" }}>
          {/* Vertical line */}
          <div style={{
            position: "absolute", left: "9px", top: "6px",
            bottom: "6px", width: "2px",
            background: "rgb(var(--brand-primary) / 0.15)",
            borderRadius: "9999px",
          }} />

          <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
            {HISTORY.map((m, i) => (
              <div key={i} style={{ position: "relative" }}>
                {/* Timeline dot */}
                <div style={{
                  position: "absolute", left: "-27px", top: "4px",
                  width: "12px", height: "12px", borderRadius: "50%",
                  background: "rgb(var(--brand-primary))",
                  border: "2px solid rgb(var(--bg))",
                  boxShadow: "0 0 0 2px rgb(var(--brand-primary) / 0.2)",
                }} />

                <div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: "10px", marginBottom: "6px" }}>
                    <span style={{
                      fontSize: "var(--text-sm)", fontWeight: "var(--fw-bold)",
                      color: "rgb(var(--brand-primary))", fontVariantNumeric: "tabular-nums",
                    }}>
                      {m.year}
                    </span>
                    <h3 style={{ margin: 0, fontSize: "var(--text-base)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--text))" }}>
                      {m.title}
                    </h3>
                  </div>
                  <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--muted))", lineHeight: "var(--lh-normal)" }}>
                    {m.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Committee ── */}
      <section>
        <h2 style={{ margin: "0 0 8px", fontSize: "var(--text-2xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
          Your Committee
        </h2>
        <p style={{ margin: "0 0 28px", fontSize: "var(--text-sm)", color: "rgb(var(--muted))" }}>
          The people who keep the club running
        </p>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(min(260px, 100%), 1fr))",
          gap: "16px",
        }}>
          {COMMITTEE.map((person) => (
            <div key={person.id} style={{
              background: "rgb(var(--surface))", borderRadius: "16px",
              border: "1px solid rgb(var(--divider) / var(--divider-opacity))",
              padding: "20px",
              display: "flex", flexDirection: "column", gap: "12px",
            }}>
              {/* Avatar + name */}
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{
                  width: "44px", height: "44px", borderRadius: "12px", flexShrink: 0,
                  background: "rgb(var(--brand-primary) / 0.1)",
                  border: "1.5px solid rgb(var(--brand-primary) / 0.2)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "14px", fontWeight: "var(--fw-bold)", color: "rgb(var(--brand-primary))",
                }}>
                  {initials(person.name)}
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: "var(--text-sm)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
                    {person.name}
                  </p>
                  <p style={{ margin: "2px 0 0", fontSize: "var(--text-xs)", fontWeight: "var(--fw-semibold)", color: "rgb(var(--brand-primary))", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    {person.role}
                  </p>
                </div>
              </div>

              <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))", lineHeight: "var(--lh-normal)" }}>
                {person.bio}
              </p>

              {/* Contact */}
              <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "auto" }}>
                <a href={`mailto:${person.email}`} style={{
                  fontSize: "var(--text-xs)", color: "rgb(var(--brand-primary))",
                  textDecoration: "none", display: "flex", alignItems: "center", gap: "5px",
                }}>
                  ✉️ {person.email}
                </a>
                {person.phone && (
                  <a href={`tel:${person.phone}`} style={{
                    fontSize: "var(--text-xs)", color: "rgb(var(--muted))",
                    textDecoration: "none", display: "flex", alignItems: "center", gap: "5px",
                  }}>
                    📞 {person.phone}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Contact ── */}
      <section>
        <h2 style={{ margin: "0 0 24px", fontSize: "var(--text-2xl)", fontWeight: "var(--fw-bold)", color: "rgb(var(--text))" }}>
          Contact Us
        </h2>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(min(220px, 100%), 1fr))",
          gap: "12px",
        }}>
          {[
            { icon: "📍", label: "Address",  value: CLUB_INFO.address,  href: undefined          },
            { icon: "✉️",  label: "Email",    value: CLUB_INFO.email,    href: `mailto:${CLUB_INFO.email}` },
            { icon: "📞", label: "Phone",    value: CLUB_INFO.phone,    href: `tel:${CLUB_INFO.phone}`    },
          ].map(({ icon, label, value, href }) => (
            <div key={label} style={{
              padding: "16px", borderRadius: "14px",
              background: "rgb(var(--surface))",
              border: "1px solid rgb(var(--divider) / var(--divider-opacity))",
              display: "flex", flexDirection: "column", gap: "6px",
            }}>
              <span style={{ fontSize: "22px" }}>{icon}</span>
              <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "rgb(var(--muted))", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: "var(--fw-semibold)" }}>
                {label}
              </p>
              {href ? (
                <a href={href} style={{ fontSize: "var(--text-sm)", color: "rgb(var(--brand-primary))", fontWeight: "var(--fw-medium)", textDecoration: "none" }}>
                  {value}
                </a>
              ) : (
                <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "rgb(var(--text))", fontWeight: "var(--fw-medium)" }}>
                  {value}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Social */}
        <div style={{ display: "flex", gap: "10px", marginTop: "16px", flexWrap: "wrap" }}>
          {Object.entries(CLUB_INFO.social).map(([platform, url]) => (
            <a key={platform} href={url} target="_blank" rel="noopener noreferrer" style={{
              padding: "8px 16px", borderRadius: "10px",
              border: "1px solid rgb(var(--divider) / calc(var(--divider-opacity) * 2))",
              background: "rgb(var(--surface))",
              fontSize: "var(--text-sm)", fontWeight: "var(--fw-medium)",
              color: "rgb(var(--text))", textDecoration: "none",
              textTransform: "capitalize",
            }}>
              {platform}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
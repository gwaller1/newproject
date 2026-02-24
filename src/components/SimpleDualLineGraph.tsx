"use client";

import type { ReactNode } from "react";
import { useState, useId, useCallback } from "react";

export type DualPoint = {
  xLabel: string;
  yLeft: number;
  yRight: number;
};

type Props = {
  title?: ReactNode;
  points: DualPoint[];
  className?: string;

  leftAxisLabel?: ReactNode;
  rightAxisLabel?: ReactNode;

  /** Horizontal grid bands (default 4). */
  gridLines?: number;

  /** Fill under LEFT line (default true). */
  fillLeft?: boolean;

  /** Built-in formatting */
  leftFormat?: "number" | "currency";
  rightFormat?: "number" | "currency";
  leftCurrency?: "EUR" | "USD" | "GBP" | "SEK";
  rightCurrency?: "EUR" | "USD" | "GBP" | "SEK";

  /** Accessible description of what the chart shows. */
  ariaDescription?: string;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function niceStep(span: number, targetTicks: number) {
  const raw = span / Math.max(1, targetTicks);
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const frac = raw / pow;
  const niceFrac =
    frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 2.5 ? 2.5 : frac <= 5 ? 5 : 10;
  return niceFrac * pow;
}

function niceDomain(min: number, max: number, ticks: number) {
  const span = Math.max(1e-9, max - min);
  const step = niceStep(span, ticks);
  const niceMin = Math.floor(min / step) * step;
  const niceMax = Math.ceil(max / step) * step;
  return { niceMin, niceMax, step };
}

function approxTextPx(s: string) {
  return s.length * 7 + 10;
}

function formatNumber(v: number) {
  return Math.round(v).toLocaleString();
}

function formatCurrency(v: number, currency: NonNullable<Props["leftCurrency"]>) {
  const withSep = Math.round(v).toLocaleString();
  if (currency === "EUR") return `€${withSep}`;
  if (currency === "USD") return `$${withSep}`;
  if (currency === "GBP") return `£${withSep}`;
  if (currency === "SEK") return `${withSep} kr`;
  return withSep;
}

function niceFmt(v: number) {
  const abs = Math.abs(v);
  if (abs >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(v / 1_000).toFixed(1)}k`;
  return String(Math.round(v));
}

function nodeToText(n: ReactNode, fallback: string) {
  if (typeof n === "string") return n;
  if (typeof n === "number") return String(n);
  return fallback;
}

/** Smooth cubic Bézier path through a series of points. */
function smoothPath(coords: { x: number; y: number }[]): string {
  if (coords.length === 0) return "";
  if (coords.length === 1)
    return `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`;

  const tension = 0.35;
  let d = `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`;

  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[Math.max(0, i - 1)];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[Math.min(coords.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }

  return d;
}

// CSS var shorthands — all colours come from globals.css tokens
const C = {
  line:          `rgb(var(--chart-line) / var(--chart-line-opacity))`,
  fill:          `rgb(var(--chart-fill))`,
  point:         `rgb(var(--chart-point) / var(--chart-point-opacity))`,
  pointRing:     `rgb(var(--chart-point-ring) / var(--chart-point-ring-opacity))`,
  axis:          `rgb(var(--chart-axis) / var(--chart-axis-opacity))`,
  grid:          `rgb(var(--chart-grid) / var(--chart-grid-opacity))`,
  text:          `rgb(var(--chart-text) / var(--chart-text-opacity))`,
  muted:         `rgb(var(--chart-muted) / var(--chart-muted-opacity))`,
  cursor:        `rgb(var(--chart-cursor) / var(--chart-cursor-opacity))`,
  tooltipBg:     `rgb(var(--chart-tooltip-bg))`,
  tooltipText:   `rgb(var(--chart-tooltip-text))`,
  tooltipMuted:  `rgb(var(--chart-tooltip-muted))`,
  tooltipBorder: `rgb(var(--chart-tooltip-border) / var(--chart-tooltip-border-opacity))`,
  shadow:        `rgb(var(--shadow-rgb) / var(--shadow-opacity))`,
  // Right-series uses --brand-accent1 so the two lines are visually distinct
  // but both still live inside the design-token system.
  lineRight:     `rgb(var(--brand-accent1))`,
  pointRight:    `rgb(var(--brand-accent1))`,
  fillRight:     `rgb(var(--brand-accent1))`,
} as const;

// ─── Component ────────────────────────────────────────────────────────────────

export function SimpleDualLineGraph({
  title,
  points,
  className,
  leftAxisLabel = "Left",
  rightAxisLabel = "Right",
  gridLines = 4,
  fillLeft = true,
  leftFormat = "number",
  rightFormat = "number",
  leftCurrency = "EUR",
  rightCurrency = "EUR",
  ariaDescription,
}: Props) {
  const uid = useId().replace(/:/g, "");
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const w = 640;
  const h = 260;
  const padYTop = 28;
  const padYBottom = 36;

  const n = Math.max(1, points.length);

  // ── formatters ───────────────────────────────────────────────────────────
  const fmtLeft = (v: number) =>
    leftFormat === "currency" ? formatCurrency(v, leftCurrency) : formatNumber(v);
  const fmtRight = (v: number) =>
    rightFormat === "currency" ? formatCurrency(v, rightCurrency) : formatNumber(v);

  // ── nice domains ─────────────────────────────────────────────────────────
  const leftYs  = points.map((p) => p.yLeft);
  const rightYs = points.map((p) => p.yRight);

  const leftDomain  = niceDomain(Math.min(...leftYs),  Math.max(...leftYs),  gridLines);
  const rightDomain = niceDomain(Math.min(...rightYs), Math.max(...rightYs), gridLines);

  const yTicks = gridLines + 1;

  const leftTickVals = Array.from(
    { length: yTicks },
    (_, i) => leftDomain.niceMax - leftDomain.step * i
  );
  const rightTickVals = Array.from(
    { length: yTicks },
    (_, i) => rightDomain.niceMax - rightDomain.step * i
  );

  // ── dynamic horizontal padding based on label widths ────────────────────
  const leftLongest  = leftTickVals.reduce((a, v) => { const s = fmtLeft(v);  return s.length > a.length ? s : a; }, "0");
  const rightLongest = rightTickVals.reduce((a, v) => { const s = fmtRight(v); return s.length > a.length ? s : a; }, "0");

  const padXLeft  = 12 + approxTextPx(leftLongest);
  const padXRight = 12 + approxTextPx(rightLongest);

  const innerW = w - padXLeft - padXRight;
  const innerH = h - padYTop - padYBottom;

  // ── coordinate helpers ───────────────────────────────────────────────────
  const xForIndex = (i: number) =>
    padXLeft + (n === 1 ? innerW / 2 : (innerW * i) / (n - 1));

  const yForLeft = (v: number) => {
    const denom = leftDomain.niceMax - leftDomain.niceMin || 1;
    const t = (v - leftDomain.niceMin) / denom;
    return padYTop + innerH * (1 - clamp(t, 0, 1));
  };

  const yForRight = (v: number) => {
    const denom = rightDomain.niceMax - rightDomain.niceMin || 1;
    const t = (v - rightDomain.niceMin) / denom;
    return padYTop + innerH * (1 - clamp(t, 0, 1));
  };

  const coords = points.map((p, i) => ({
    x:      xForIndex(i),
    yLeft:  yForLeft(p.yLeft),
    yRight: yForRight(p.yRight),
    label:  p.xLabel,
    vLeft:  p.yLeft,
    vRight: p.yRight,
  }));

  // ── paths ────────────────────────────────────────────────────────────────
  const leftLineD  = smoothPath(coords.map((c) => ({ x: c.x, y: c.yLeft  })));
  const rightLineD = smoothPath(coords.map((c) => ({ x: c.x, y: c.yRight })));

  const leftAreaD =
    coords.length === 0
      ? ""
      : [
          `M ${coords[0].x.toFixed(2)} ${(padYTop + innerH).toFixed(2)}`,
          ...coords.map((c) => `L ${c.x.toFixed(2)} ${c.yLeft.toFixed(2)}`),
          `L ${coords[coords.length - 1].x.toFixed(2)} ${(padYTop + innerH).toFixed(2)}`,
          "Z",
        ].join(" ");

  // ── X label stepping ─────────────────────────────────────────────────────
  const minLabelGapPx   = 12;
  const avgLabelCharPx  = 7.5;
  const maxLabelLen     = Math.max(1, ...coords.map((c) => String(c.label).length));
  const approxLabelW    = maxLabelLen * avgLabelCharPx + minLabelGapPx;
  const maxLabels       = Math.max(2, Math.floor(innerW / approxLabelW));
  const step            = Math.max(1, Math.ceil(coords.length / maxLabels));
  const last            = coords.length - 1;
  const shouldShowLabel = (i: number) => i % step === 0 || (i === last && last > 0);

  // ── hover ─────────────────────────────────────────────────────────────────
  const hovered = hoveredIndex !== null ? coords[hoveredIndex] : null;

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (coords.length === 0) return;
      const svg  = e.currentTarget;
      const rect = svg.getBoundingClientRect();
      const mouseX = ((e.clientX - rect.left) / rect.width) * w;
      let closest = 0;
      let minDist = Infinity;
      coords.forEach((c, i) => {
        const d = Math.abs(c.x - mouseX);
        if (d < minDist) { minDist = d; closest = i; }
      });
      setHoveredIndex(closest);
    },
    [coords, w]
  );

  const handleMouseLeave = useCallback(() => setHoveredIndex(null), []);

  // ── tooltip geometry ──────────────────────────────────────────────────────
  const tooltipW = 160;
  const tooltipH = 92;

  // Anchor above the higher of the two hovered points
  const anchorY = hovered ? Math.min(hovered.yLeft, hovered.yRight) : 0;
  const tooltipX = hovered
    ? clamp(hovered.x - tooltipW / 2, padXLeft, padXLeft + innerW - tooltipW)
    : 0;
  const tooltipY = hovered ? Math.max(padYTop, anchorY - tooltipH - 14) : 0;
  const arrowTipX = hovered
    ? clamp(hovered.x, tooltipX + 10, tooltipX + tooltipW - 10)
    : 0;

  const leftLabelText  = nodeToText(leftAxisLabel,  "Left");
  const rightLabelText = nodeToText(rightAxisLabel, "Right");

  const fillGradId = `dual-fill-${uid}`;
  const clipId     = `dual-clip-${uid}`;

  return (
    <div className={["w-full", className ?? ""].filter(Boolean).join(" ")}>
      {title ? (
        <div
          style={{
            marginBottom: "1rem",
            fontWeight: "var(--fw-semibold)",
            fontSize: "var(--text-base)",
            lineHeight: "var(--lh-snug)",
            color: `rgb(var(--text))`,
          }}
        >
          {title}
        </div>
      ) : null}

      <svg
        viewBox={`0 0 ${w} ${h}`}
        width="100%"
        height="auto"
        style={{ display: "block", overflow: "visible" }}
        role="img"
        aria-label={
          ariaDescription ?? (typeof title === "string" ? title : "Dual-axis line chart")
        }
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <defs>
          {/* Left series area gradient */}
          <linearGradient id={fillGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={C.fill} stopOpacity="var(--chart-fill-opacity)" />
            <stop offset="100%" stopColor={C.fill} stopOpacity="0.01" />
          </linearGradient>

          {/* Clip to inner chart area */}
          <clipPath id={clipId}>
            <rect x={padXLeft} y={padYTop} width={innerW} height={innerH} />
          </clipPath>
        </defs>

        {/* ── Axis header labels ── */}
        <text
          x={padXLeft}
          y={16}
          textAnchor="start"
          fontSize="11"
          fill={C.muted}
          fontFamily="inherit"
        >
          {leftLabelText}
        </text>
        <text
          x={padXLeft + innerW}
          y={16}
          textAnchor="end"
          fontSize="11"
          fill={C.lineRight}
          fillOpacity={0.75}
          fontFamily="inherit"
        >
          {rightLabelText}
        </text>

        {/* ── Legend dots (top-right of header area) ── */}
        <circle cx={padXLeft + innerW - approxTextPx(rightLabelText) - 14} cy={12} r="4" fill={C.lineRight} fillOpacity={0.9} />
        <circle cx={padXLeft + 4 + approxTextPx(leftLabelText)}            cy={12} r="4" fill={C.line} />

        {/* ── Grid lines + Y labels (both axes) ── */}
        {Array.from({ length: yTicks }, (_, i) => {
          const y        = padYTop + (innerH * i) / gridLines;
          const isEdge   = i === 0 || i === yTicks - 1;
          return (
            <g key={`grid-${i}`}>
              <line
                x1={padXLeft}
                x2={padXLeft + innerW}
                y1={y}
                y2={y}
                stroke={C.grid}
                strokeWidth="var(--chart-grid-width)"
                strokeDasharray={isEdge ? undefined : "4 4"}
              />
              {/* Left (primary) Y label */}
              <text
                x={padXLeft - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fontFamily="ui-monospace, monospace"
                fill={isEdge ? C.text : C.muted}
              >
                {niceFmt(leftTickVals[i])}
              </text>
              {/* Right (secondary) Y label — tinted to match right series */}
              <text
                x={padXLeft + innerW + 10}
                y={y + 4}
                textAnchor="start"
                fontSize="11"
                fontFamily="ui-monospace, monospace"
                fill={isEdge ? C.lineRight : C.lineRight}
                fillOpacity={isEdge ? 0.75 : 0.45}
              >
                {niceFmt(rightTickVals[i])}
              </text>
            </g>
          );
        })}

        {/* ── X axis baseline ── */}
        <line
          x1={padXLeft}
          x2={padXLeft + innerW}
          y1={padYTop + innerH}
          y2={padYTop + innerH}
          stroke={C.axis}
          strokeWidth="1.5"
        />

        {/* ── Hover crosshair ── */}
        {hovered ? (
          <line
            x1={hovered.x} x2={hovered.x}
            y1={padYTop}    y2={padYTop + innerH}
            stroke={C.cursor}
            strokeWidth="var(--chart-cursor-width)"
            strokeDasharray="4 4"
            style={{ pointerEvents: "none" }}
          />
        ) : null}

        {/* ── Left area fill ── */}
        {fillLeft && leftAreaD ? (
          <path
            d={leftAreaD}
            fill={`url(#${fillGradId})`}
            stroke="none"
            clipPath={`url(#${clipId})`}
          />
        ) : null}

        {/* ── Left line (primary) ── */}
        {leftLineD ? (
          <path
            d={leftLineD}
            fill="none"
            stroke={C.line}
            strokeWidth="var(--chart-line-width)"
            strokeLinecap="round"
            strokeLinejoin="round"
            clipPath={`url(#${clipId})`}
          />
        ) : null}

        {/* ── Right line (accent) ── */}
        {rightLineD ? (
          <path
            d={rightLineD}
            fill="none"
            stroke={C.lineRight}
            strokeWidth="var(--chart-line-width)"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="6 3"
            clipPath={`url(#${clipId})`}
          />
        ) : null}

        {/* ── Points (both series) ── */}
        {coords.map((c, i) => {
          const active = hoveredIndex === i;
          return (
            <g key={`p-${i}`}>
              {/* Full-column invisible hit area */}
              <rect
                x={c.x - (n > 1 ? innerW / (2 * (n - 1)) : innerW / 2)}
                y={padYTop}
                width={n > 1 ? innerW / (n - 1) : innerW}
                height={innerH}
                fill="transparent"
                style={{ cursor: "crosshair" }}
              />

              {/* Left point */}
              <circle
                cx={c.x} cy={c.yLeft}
                r={active ? 8 : 5.5}
                fill={C.pointRing}
                style={{ transition: "r 0.15s ease", pointerEvents: "none" }}
              />
              <circle
                cx={c.x} cy={c.yLeft}
                r={active ? 5 : 3.5}
                fill={C.point}
                style={{ transition: "r 0.15s ease", pointerEvents: "none" }}
              />

              {/* Right point */}
              <circle
                cx={c.x} cy={c.yRight}
                r={active ? 8 : 5.5}
                fill={C.pointRing}
                style={{ transition: "r 0.15s ease", pointerEvents: "none" }}
              />
              <circle
                cx={c.x} cy={c.yRight}
                r={active ? 5 : 3.5}
                fill={C.pointRight}
                style={{ transition: "r 0.15s ease", pointerEvents: "none" }}
              />
            </g>
          );
        })}

        {/* ── Tooltip ── */}
        {hovered ? (() => {
          // Row layout constants — avoids any dot/text collision
          const pad   = 12; // inner padding
          const dotR  = 4;
          const dotCx = tooltipX + pad + dotR;
          const textX = tooltipX + pad + dotR * 2 + 6; // always left of dot + gap

          // Row 1: X label header
          const headerY = tooltipY + 16;
          // Divider
          const divY    = tooltipY + 22;
          // Row 2: left series
          const row1LabelY = tooltipY + 36;
          const row1ValueY = tooltipY + 52;
          // Horizontal separator between rows
          const sepY    = tooltipY + 58;
          // Row 3: right series
          const row2LabelY = tooltipY + 70;
          const row2ValueY = tooltipY + 82; // won't render, height covers it

          return (
            <g style={{ pointerEvents: "none" }}>
              {/* Drop shadow */}
              <rect
                x={tooltipX + 1} y={tooltipY + 2}
                width={tooltipW} height={tooltipH}
                rx="8" fill={C.shadow}
              />
              {/* Background */}
              <rect
                x={tooltipX} y={tooltipY}
                width={tooltipW} height={tooltipH}
                rx="8"
                fill={C.tooltipBg}
                stroke={C.tooltipBorder}
                strokeWidth="1"
              />
              {/* Arrow */}
              <polygon
                points={[
                  `${arrowTipX - 5},${tooltipY + tooltipH}`,
                  `${arrowTipX + 5},${tooltipY + tooltipH}`,
                  `${arrowTipX},${tooltipY + tooltipH + 5}`,
                ].join(" ")}
                fill={C.tooltipBg}
              />
              <line
                x1={arrowTipX - 5} y1={tooltipY + tooltipH}
                x2={arrowTipX + 5} y2={tooltipY + tooltipH}
                stroke={C.tooltipBorder} strokeWidth="1"
              />

              {/* ── Header: X label centred ── */}
              <text
                x={tooltipX + tooltipW / 2} y={headerY}
                textAnchor="middle" fontSize="11"
                fontFamily="inherit" fill={C.tooltipMuted}
              >
                {hovered.label}
              </text>

              {/* Header divider */}
              <line
                x1={tooltipX + 10} y1={divY}
                x2={tooltipX + tooltipW - 10} y2={divY}
                stroke={C.tooltipBorder} strokeWidth="1"
              />

              {/* ── Row 1: Left series ── */}
              {/* Dot sits on the value baseline so it never overlaps the label */}
              <circle cx={dotCx} cy={row1ValueY - 4} r={dotR} fill={C.point} />
              <text
                x={textX} y={row1LabelY}
                fontSize="10" fontFamily="inherit" fill={C.tooltipMuted}
              >
                {leftLabelText}
              </text>
              <text
                x={textX} y={row1ValueY}
                fontSize="13" fontWeight="600"
                fontFamily="ui-monospace, monospace" fill={C.tooltipText}
              >
                {fmtLeft(hovered.vLeft)}
              </text>

              {/* Row separator */}
              <line
                x1={tooltipX + 10} y1={sepY}
                x2={tooltipX + tooltipW - 10} y2={sepY}
                stroke={C.tooltipBorder} strokeWidth="1"
                strokeDasharray="3 3"
              />

              {/* ── Row 2: Right series ── */}
              <circle cx={dotCx} cy={row2ValueY - 4} r={dotR} fill={C.pointRight} />
              <text
                x={textX} y={row2LabelY}
                fontSize="10" fontFamily="inherit" fill={C.tooltipMuted}
              >
                {rightLabelText}
              </text>
              <text
                x={textX} y={row2ValueY}
                fontSize="13" fontWeight="600"
                fontFamily="ui-monospace, monospace" fill={C.tooltipText}
              >
                {fmtRight(hovered.vRight)}
              </text>
            </g>
          );
        })() : null}

        {/* ── X labels ── */}
        {coords.map((c, i) => {
          if (!shouldShowLabel(i)) return null;
          return (
            <text
              key={`x-${i}`}
              x={c.x}
              y={padYTop + innerH + 22}
              textAnchor="middle"
              fontSize="11"
              fontFamily="inherit"
              fill={C.muted}
            >
              {c.label}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
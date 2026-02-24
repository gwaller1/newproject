"use client";

import type { ReactNode } from "react";
import { useState, useId, useCallback } from "react";

export type Point = {
  xLabel: string;
  y: number;
};

type Props = {
  title?: ReactNode;
  points: Point[];
  className?: string;
  /** Number of horizontal grid bands (default 4). */
  gridLines?: number;
  /** Show area fill under the line (default true). */
  fill?: boolean;
  /** Show value labels on hover (default true). */
  pointHoverValues?: boolean;
  /** Accessible description of what the chart shows. */
  ariaDescription?: string;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function niceFmt(v: number) {
  const abs = Math.abs(v);
  if (abs >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(v / 1_000).toFixed(1)}k`;
  return String(Math.round(v));
}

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

// CSS var shorthands — keeps JSX readable and all colours come from globals.css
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
} as const;

export function SimpleLineGraph({
  title,
  points,
  className,
  gridLines = 4,
  fill = true,
  pointHoverValues = true,
  ariaDescription,
}: Props) {
  const uid = useId().replace(/:/g, "");
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const w = 640;
  const h = 260;
  const padX = 52;
  const padYTop = 28;
  const padYBottom = 36;
  const innerW = w - padX - 16;
  const innerH = h - padYTop - padYBottom;

  // ── value range ──────────────────────────────────────────────────────────
  const ys = points.map((p) => p.y);
  const rawMin = points.length === 0 ? 0 : Math.min(...ys);
  const rawMax = points.length === 0 ? 1 : Math.max(...ys);
  const span = Math.max(1, rawMax - rawMin);
  const minY = rawMin - span * 0.15;
  const maxY = rawMax + span * 0.15;

  // ── coordinate helpers ───────────────────────────────────────────────────
  const n = Math.max(1, points.length);
  const xForIndex = (i: number) =>
    padX + (n === 1 ? innerW / 2 : (innerW * i) / (n - 1));

  const yForValue = (v: number) => {
    const t = (v - minY) / (maxY - minY);
    return padYTop + innerH * (1 - clamp(t, 0, 1));
  };

  const coords = points.map((p, i) => ({
    x: xForIndex(i),
    y: yForValue(p.y),
    label: p.xLabel,
    value: p.y,
  }));

  // ── paths ────────────────────────────────────────────────────────────────
  const lineD = smoothPath(coords);

  const areaD =
    coords.length === 0
      ? ""
      : [
          `M ${coords[0].x.toFixed(2)} ${(padYTop + innerH).toFixed(2)}`,
          ...coords.map((c) => `L ${c.x.toFixed(2)} ${c.y.toFixed(2)}`),
          `L ${coords[coords.length - 1].x.toFixed(2)} ${(padYTop + innerH).toFixed(2)}`,
          "Z",
        ].join(" ");

  // ── Y ticks ──────────────────────────────────────────────────────────────
  const yTickVals = Array.from({ length: gridLines + 1 }, (_, i) => {
    const t = i / gridLines;
    return maxY - (maxY - minY) * t;
  });

  // ── X label density ──────────────────────────────────────────────────────
  const minLabelGapPx = 12;
  const avgLabelCharPx = 7.5;
  const maxLabelLen = Math.max(1, ...coords.map((c) => String(c.label).length));
  const approxLabelWidth = maxLabelLen * avgLabelCharPx + minLabelGapPx;
  const maxLabels = Math.max(2, Math.floor(innerW / approxLabelWidth));
  const step = Math.max(1, Math.ceil(coords.length / maxLabels));
  const last = coords.length - 1;
  const shouldShowLabel = (i: number) =>
    i % step === 0 || (i === last && last > 0);

  // ── hover ─────────────────────────────────────────────────────────────────
  const hovered = hoveredIndex !== null ? coords[hoveredIndex] : null;

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (!pointHoverValues || coords.length === 0) return;
      const svg = e.currentTarget;
      const rect = svg.getBoundingClientRect();
      const mouseX = ((e.clientX - rect.left) / rect.width) * w;
      let closest = 0;
      let minDist = Infinity;
      coords.forEach((c, i) => {
        const d = Math.abs(c.x - mouseX);
        if (d < minDist) {
          minDist = d;
          closest = i;
        }
      });
      setHoveredIndex(closest);
    },
    [coords, pointHoverValues, w]
  );

  const handleMouseLeave = useCallback(() => setHoveredIndex(null), []);

  // ── tooltip geometry ──────────────────────────────────────────────────────
  const tooltipW = 72;
  const tooltipH = 32;
  const tooltipX = hovered
    ? clamp(hovered.x - tooltipW / 2, padX, padX + innerW - tooltipW)
    : 0;
  const tooltipY = hovered
    ? Math.max(padYTop, hovered.y - tooltipH - 14)
    : 0;
  const arrowTipX = hovered
    ? clamp(hovered.x, tooltipX + 8, tooltipX + tooltipW - 8)
    : 0;

  const fillGradId = `fill-${uid}`;
  const clipId = `clip-${uid}`;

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
          ariaDescription ?? (typeof title === "string" ? title : "Line chart")
        }
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <defs>
          {/* Area fill: uses --chart-fill / --chart-fill-opacity at top, fades out */}
          <linearGradient id={fillGradId} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={C.fill}
              stopOpacity="var(--chart-fill-opacity)"
            />
            <stop offset="100%" stopColor={C.fill} stopOpacity="0.01" />
          </linearGradient>

          {/* Clip inner chart area so paths don't bleed into label gutters */}
          <clipPath id={clipId}>
            <rect x={padX} y={padYTop} width={innerW} height={innerH} />
          </clipPath>
        </defs>

        {/* ── Grid lines + Y labels ── */}
        {yTickVals.map((v, i) => {
          const y = yForValue(v);
          const isEdge = i === 0 || i === yTickVals.length - 1;
          return (
            <g key={`y-${i}`}>
              <line
                x1={padX}
                x2={padX + innerW}
                y1={y}
                y2={y}
                stroke={C.grid}
                strokeWidth="var(--chart-grid-width)"
                strokeDasharray={isEdge ? undefined : "4 4"}
              />
              <text
                x={padX - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fontFamily="ui-monospace, monospace"
                fill={isEdge ? C.text : C.muted}
              >
                {niceFmt(v)}
              </text>
            </g>
          );
        })}

        {/* ── X axis baseline ── */}
        <line
          x1={padX}
          x2={padX + innerW}
          y1={padYTop + innerH}
          y2={padYTop + innerH}
          stroke={C.axis}
          strokeWidth="1.5"
        />

        {/* ── Hover crosshair ── */}
        {hovered ? (
          <line
            x1={hovered.x}
            x2={hovered.x}
            y1={padYTop}
            y2={padYTop + innerH}
            stroke={C.cursor}
            strokeWidth="var(--chart-cursor-width)"
            strokeDasharray="4 4"
            style={{ pointerEvents: "none" }}
          />
        ) : null}

        {/* ── Area fill ── */}
        {fill && areaD ? (
          <path
            d={areaD}
            fill={`url(#${fillGradId})`}
            stroke="none"
            clipPath={`url(#${clipId})`}
          />
        ) : null}

        {/* ── Line ── */}
        {lineD ? (
          <path
            d={lineD}
            fill="none"
            stroke={C.line}
            strokeWidth="var(--chart-line-width)"
            strokeLinecap="round"
            strokeLinejoin="round"
            clipPath={`url(#${clipId})`}
          />
        ) : null}

        {/* ── Points ── */}
        {coords.map((c, i) => {
          const active = hoveredIndex === i;
          return (
            <g key={`p-${i}`}>
              {/* Full-column invisible hit area for easy hover */}
              <rect
                x={c.x - (n > 1 ? innerW / (2 * (n - 1)) : innerW / 2)}
                y={padYTop}
                width={n > 1 ? innerW / (n - 1) : innerW}
                height={innerH}
                fill="transparent"
                style={{ cursor: "crosshair" }}
              />
              {/* Outer ring — uses --chart-point-ring token (white by default) */}
              <circle
                cx={c.x}
                cy={c.y}
                r={active ? 8 : 5.5}
                fill={C.pointRing}
                style={{
                  transition: "r 0.15s ease, fill-opacity 0.15s ease",
                  pointerEvents: "none",
                }}
              />
              {/* Inner dot — uses --chart-point token */}
              <circle
                cx={c.x}
                cy={c.y}
                r={active ? 5 : 3.5}
                fill={C.point}
                style={{ transition: "r 0.15s ease", pointerEvents: "none" }}
              />
            </g>
          );
        })}

        {/* ── Tooltip ── */}
        {pointHoverValues && hovered ? (
          <g style={{ pointerEvents: "none" }}>
            {/* Subtle drop shadow */}
            <rect
              x={tooltipX + 1}
              y={tooltipY + 2}
              width={tooltipW}
              height={tooltipH}
              rx="8"
              fill={C.shadow}
            />
            {/* Background */}
            <rect
              x={tooltipX}
              y={tooltipY}
              width={tooltipW}
              height={tooltipH}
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
            {/* Arrow border seam */}
            <line
              x1={arrowTipX - 5}
              y1={tooltipY + tooltipH}
              x2={arrowTipX + 5}
              y2={tooltipY + tooltipH}
              stroke={C.tooltipBorder}
              strokeWidth="1"
            />
            {/* Value text */}
            <text
              x={tooltipX + tooltipW / 2}
              y={tooltipY + tooltipH / 2 + 5}
              textAnchor="middle"
              fontSize="var(--text-sm)"
              fontWeight="var(--fw-semibold)"
              fontFamily="ui-monospace, monospace"
              fill={C.tooltipText}
            >
              {niceFmt(hovered.value)}
            </text>
          </g>
        ) : null}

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
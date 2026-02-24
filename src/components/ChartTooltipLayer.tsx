"use client";

import { useMemo, useRef, useState } from "react";

export type HoverPoint = {
  x: number; // svg coord
  y: number; // svg coord
  label: string;
  value: number;
};

type Bounds = {
  x: number; // left of plot area in svg coords
  y: number; // top of plot area
  w: number; // width
  h: number; // height
};

type Props = {
  svgWidth: number;
  svgHeight: number;
  plot: Bounds;
  points: HoverPoint[];
  formatValue?: (v: number) => string;
  /** Optional custom tooltip content */
  renderTooltip?: (p: HoverPoint) => React.ReactNode;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function ChartTooltipLayer({
  svgWidth,
  svgHeight,
  plot,
  points,
  formatValue,
  renderTooltip,
}: Props) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [isInside, setIsInside] = useState(false);

  const sorted = useMemo(() => {
    // assume points are already left->right, but enforce for safety
    return [...points].sort((a, b) => a.x - b.x);
  }, [points]);

  const active = activeIdx == null ? null : sorted[activeIdx];

  const fmt = (v: number) => {
    if (formatValue) return formatValue(v);
    if (Math.abs(v) >= 1000) return Math.round(v).toLocaleString();
    return String(Math.round(v));
  };

  function clientToSvgX(clientX: number) {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * svgWidth;
    return x;
  }

  function findNearestIndex(x: number) {
    // binary search nearest by x
    let lo = 0;
    let hi = sorted.length - 1;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (sorted[mid].x < x) lo = mid + 1;
      else hi = mid;
    }
    const i = lo;
    if (i <= 0) return 0;
    const prev = i - 1;
    return Math.abs(sorted[prev].x - x) <= Math.abs(sorted[i].x - x) ? prev : i;
  }

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const x = clientToSvgX(e.clientX);
    if (x == null || sorted.length === 0) return;

    const inside =
      x >= plot.x && x <= plot.x + plot.w; // y not needed for nearest-x behaviour
    setIsInside(inside);

    if (!inside) {
      setActiveIdx(null);
      return;
    }

    const idx = findNearestIndex(x);
    setActiveIdx(idx);
  }

  function onLeave() {
    setIsInside(false);
    setActiveIdx(null);
  }

  // Tooltip positioning (in SVG coords)
  const tooltip = useMemo(() => {
    if (!active) return null;

    // Anchor near point, but keep within chart bounds
    const boxW = 150; // layout hint (we keep it stable)
    const boxH = 54;

    const preferredX = active.x + 12;
    const preferredY = active.y - boxH - 10;

    const x = clamp(preferredX, plot.x, plot.x + plot.w - boxW);
    const y = clamp(preferredY, plot.y, plot.y + plot.h - boxH);

    return { x, y, w: boxW, h: boxH };
  }, [active, plot]);

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      width="100%"
      height="auto"
      style={{ display: "block" }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      role="img"
      aria-label="Chart"
    >
      {/* Children are expected to be rendered by the caller via composition
          If you prefer, you can pass children into this component. */}

      {/* Hover visuals */}
      {active && isInside ? (
        <g>
          {/* Cursor line */}
          <line
            x1={active.x}
            x2={active.x}
            y1={plot.y}
            y2={plot.y + plot.h}
            stroke={`rgb(var(--chart-cursor) / var(--chart-cursor-opacity))`}
            strokeWidth="var(--chart-cursor-width)"
          />

          {/* Point emphasis ring */}
          <circle
            cx={active.x}
            cy={active.y}
            r="8"
            fill={`rgb(var(--brand-white) / 1)`}
          />
          <circle
            cx={active.x}
            cy={active.y}
            r="6"
            fill={`rgb(var(--chart-point) / var(--chart-point-opacity))`}
          />

          {/* Tooltip */}
          {tooltip ? (
            <g transform={`translate(${tooltip.x}, ${tooltip.y})`}>
              <rect
                x={0}
                y={0}
                width={tooltip.w}
                height={tooltip.h}
                rx={Number(String(getComputedStyle(document.documentElement).getPropertyValue("--chart-tooltip-radius")).replace("px","")) || 16}
                fill={`rgb(var(--chart-tooltip-bg) / 1)`}
                stroke={`rgb(var(--chart-tooltip-border) / var(--chart-tooltip-border-opacity))`}
                strokeWidth="1"
                style={{ filter: "none" }}
              />
              {/* shadow (SVG filter-free: emulate via stroke + global shadow token on outer wrapper if desired) */}
              <foreignObject x={0} y={0} width={tooltip.w} height={tooltip.h}>
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    boxShadow: "var(--chart-tooltip-shadow)",
                    borderRadius: "var(--chart-tooltip-radius)",
                    background: "transparent",
                  }}
                />
              </foreignObject>

              <foreignObject x={0} y={0} width={tooltip.w} height={tooltip.h}>
                <div
                  style={{
                    padding:
                      "var(--chart-tooltip-pad-y) var(--chart-tooltip-pad-x)",
                    color: "rgb(var(--chart-tooltip-text))",
                    fontFamily: "var(--font-primary), system-ui, sans-serif",
                    display: "flex",
                    flexDirection: "column",
                    gap: "var(--chart-tooltip-gap)",
                  }}
                >
                  {renderTooltip ? (
                    renderTooltip(active)
                  ) : (
                    <>
                      <div
                        style={{
                          fontSize: "var(--chart-tooltip-title-size)",
                          color: `rgb(var(--chart-tooltip-muted))`,
                        }}
                      >
                        {active.label}
                      </div>
                      <div
                        style={{
                          fontSize: "var(--chart-tooltip-value-size)",
                          fontWeight: "var(--fw-semibold)",
                        }}
                      >
                        {fmt(active.value)}
                      </div>
                    </>
                  )}
                </div>
              </foreignObject>
            </g>
          ) : null}
        </g>
      ) : null}
    </svg>
  );
}
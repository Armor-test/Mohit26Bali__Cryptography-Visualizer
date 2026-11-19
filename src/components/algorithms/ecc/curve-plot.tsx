"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { CURVE, allCurvePoints, type ECPoint } from "@/lib/crypto/ecc";

const SIZE = 340;
const PAD = 28;
const SCALE = (SIZE - PAD * 2) / CURVE.p;

function toSvg(x: number, y: number) {
  return { sx: PAD + x * SCALE, sy: SIZE - PAD - y * SCALE };
}

// A purely illustrative continuous-curve backdrop (the real-valued
// y² = x³+2x+2, not reduced mod p) — this is NOT what the cryptography
// operates on, just the classic "why does point addition work this way"
// shape. The actual math happens on the discrete scatter points below.
function continuousCurvePath(): string {
  const { a, b } = CURVE;
  const pts: [number, number][] = [];
  for (let xi = -20; xi <= 400; xi++) {
    const x = -2 + (xi / 400) * 20;
    const rhs = x * x * x + a * x + b;
    if (rhs >= 0) pts.push([x, Math.sqrt(rhs)]);
  }
  const upper = pts.map(([x, y]) => `${x},${y}`).join(" L ");
  const lower = [...pts].reverse().map(([x, y]) => `${x},${-y}`).join(" L ");
  return `M ${upper} L ${lower} Z`;
}

export function CurvePlot({ highlight = [] }: { highlight?: { point: ECPoint; color: string; label?: string }[] }) {
  const points = useMemo(() => allCurvePoints(), []);

  return (
    <div className="flex flex-col items-center gap-3">
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="rounded-lg border border-border bg-background-elevated">
        {/* grid */}
        {Array.from({ length: CURVE.p + 1 }).map((_, i) => (
          <g key={i}>
            <line
              x1={PAD + i * SCALE} y1={PAD} x2={PAD + i * SCALE} y2={SIZE - PAD}
              stroke="var(--border)" strokeWidth={0.5}
            />
            <line
              x1={PAD} y1={PAD + i * SCALE} x2={SIZE - PAD} y2={PAD + i * SCALE}
              stroke="var(--border)" strokeWidth={0.5}
            />
          </g>
        ))}

        {/* discrete points that actually satisfy y² = x³+2x+2 (mod 17) */}
        {points.map((p, i) => {
          const { sx, sy } = toSvg(p.x, p.y);
          return (
            <motion.circle
              key={i}
              cx={sx}
              cy={sy}
              r={3.5}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.02 }}
              fill="var(--accent-cyan)"
              opacity={0.55}
            />
          );
        })}

        {highlight.map((h, i) => {
          const { sx, sy } = toSvg(h.point.x, h.point.y);
          return (
            <g key={i}>
              <motion.circle
                cx={sx}
                cy={sy}
                r={6}
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1.4, 1] }}
                transition={{ duration: 0.4 }}
                fill={h.color}
              />
              {h.label && (
                <text x={sx + 9} y={sy - 7} fontSize={11} fontFamily="var(--font-mono)" fill={h.color}>
                  {h.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="max-w-xs text-center text-[11px] text-muted-foreground">
        Every cyan dot is a real point satisfying y² = x³ + 2x + 2 (mod 17) —
        this discrete scatter, not a smooth curve, is what the cryptography
        actually operates on.
      </p>
    </div>
  );
}

export function ContinuousCurveIllustration() {
  const path = useMemo(() => continuousCurvePath(), []);
  return (
    <svg width={220} height={160} viewBox="-6 -6 12 12" className="mx-auto">
      <motion.path
        d={path}
        fill="none"
        stroke="var(--accent-purple)"
        strokeWidth={0.06}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 0.8 }}
        transition={{ duration: 1.2 }}
      />
    </svg>
  );
}

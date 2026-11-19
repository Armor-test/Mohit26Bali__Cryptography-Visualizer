"use client";

import { motion } from "framer-motion";
import { ALPHABET } from "@/lib/crypto/caesar";

const SIZE = 320;
const CENTER = SIZE / 2;
const OUTER_R = 138;
const INNER_R = 96;

function round(n: number) {
  return Math.round(n * 1000) / 1000;
}

function pointOn(radius: number, index: number) {
  const angle = (index / 26) * 2 * Math.PI - Math.PI / 2;
  return {
    x: round(CENTER + radius * Math.cos(angle)),
    y: round(CENTER + radius * Math.sin(angle)),
  };
}

export function CipherWheel({
  shift,
  highlightIndex,
}: {
  shift: number;
  highlightIndex: number | null;
}) {
  const rotation = (shift / 26) * 360;

  return (
    <div className="relative flex items-center justify-center">
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        <circle
          cx={CENTER}
          cy={CENTER}
          r={OUTER_R + 20}
          fill="none"
          stroke="var(--border)"
          strokeWidth={1}
        />
        <circle
          cx={CENTER}
          cy={CENTER}
          r={INNER_R - 20}
          fill="none"
          stroke="var(--border)"
          strokeWidth={1}
        />

        {/* Outer ring: plaintext alphabet, static */}
        <g>
          {ALPHABET.split("").map((letter, i) => {
            const { x, y } = pointOn(OUTER_R, i);
            const active = highlightIndex === i;
            return (
              <g key={`outer-${letter}`}>
                <motion.circle
                  cx={x}
                  cy={y}
                  r={13}
                  fill={active ? "var(--accent-blue)" : "var(--card)"}
                  stroke={active ? "var(--accent-blue)" : "var(--border)"}
                  strokeWidth={1}
                  animate={{ scale: active ? 1.25 : 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                />
                <text
                  x={x}
                  y={y}
                  dy={4}
                  textAnchor="middle"
                  fontSize={11}
                  fontFamily="var(--font-mono)"
                  fill={active ? "#fff" : "var(--muted)"}
                  className="select-none"
                >
                  {letter}
                </text>
              </g>
            );
          })}
        </g>

        {/* Inner ring: ciphertext alphabet, rotates with shift */}
        <motion.g
          animate={{ rotate: rotation }}
          transition={{ type: "spring", stiffness: 90, damping: 16 }}
          style={{ transformOrigin: `${CENTER}px ${CENTER}px` }}
        >
          {ALPHABET.split("").map((letter, i) => {
            const { x, y } = pointOn(INNER_R, i);
            const active = highlightIndex !== null && (highlightIndex + shift) % 26 === i;
            return (
              <g key={`inner-${letter}`}>
                <motion.circle
                  cx={x}
                  cy={y}
                  r={12}
                  fill={active ? "var(--accent-purple)" : "var(--background-elevated)"}
                  stroke={active ? "var(--accent-purple)" : "var(--border)"}
                  strokeWidth={1}
                  animate={{ scale: active ? 1.25 : 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                />
                <motion.text
                  x={x}
                  y={y}
                  dy={4}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontFamily="var(--font-mono)"
                  fill={active ? "#fff" : "var(--muted-foreground)"}
                  className="select-none"
                  animate={{ rotate: -rotation }}
                  style={{ transformOrigin: `${x}px ${y}px` }}
                >
                  {letter}
                </motion.text>
              </g>
            );
          })}
        </motion.g>

        {/* Shift indicator arrow */}
        {highlightIndex !== null && (
          <motion.line
            x1={pointOn(OUTER_R - 20, highlightIndex).x}
            y1={pointOn(OUTER_R - 20, highlightIndex).y}
            x2={pointOn(INNER_R + 20, (highlightIndex + shift) % 26).x}
            y2={pointOn(INNER_R + 20, (highlightIndex + shift) % 26).y}
            stroke="var(--accent-cyan)"
            strokeWidth={2}
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
          />
        )}

        <text
          x={CENTER}
          y={CENTER - 6}
          textAnchor="middle"
          fontSize={22}
          fontFamily="var(--font-display)"
          fontWeight={600}
          fill="var(--foreground)"
        >
          +{shift}
        </text>
        <text
          x={CENTER}
          y={CENTER + 14}
          textAnchor="middle"
          fontSize={10}
          fontFamily="var(--font-mono)"
          fill="var(--muted-foreground)"
        >
          SHIFT
        </text>
      </svg>
    </div>
  );
}

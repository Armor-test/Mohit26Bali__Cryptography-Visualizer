"use client";

import { motion } from "framer-motion";
import { blockToColor } from "@/lib/crypto/block-modes";

export function PatternGrid({
  bitmap,
  blocks,
  cols,
  label,
  labelColor,
}: {
  bitmap?: number[][];
  blocks?: number[][];
  cols: number;
  label: string;
  labelColor: string;
}) {
  const cells = bitmap
    ? bitmap.flat().map((v) => (v ? "rgb(226, 232, 240)" : "rgb(15, 17, 22)"))
    : (blocks ?? []).map(blockToColor);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="text-[11px] font-medium" style={{ color: labelColor }}>
        {label}
      </div>
      <div
        className="grid gap-[2px] overflow-hidden rounded-md border border-border p-1"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {cells.map((color, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: (i % cols) * 0.01 + Math.floor(i / cols) * 0.015, duration: 0.25 }}
            className="h-4 w-4 sm:h-5 sm:w-5"
            style={{ background: color }}
          />
        ))}
      </div>
    </div>
  );
}

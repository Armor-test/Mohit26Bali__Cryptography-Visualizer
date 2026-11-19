"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import * as d3 from "d3";
import type { AvalancheDiff } from "@/lib/crypto/avalanche";
import { byteToBits } from "@/lib/crypto/avalanche";

const coolColor = "#151822";
const hotColor = "#a56bff";

export function BitHeatmap({ diff }: { diff: AvalancheDiff }) {
  const colorScale = useMemo(
    () => d3.interpolateRgb(coolColor, hotColor),
    []
  );
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div>
      <div className="mb-3 flex items-center gap-4 text-[11px] text-muted-foreground">
        <span>0 bits changed</span>
        <div className="flex h-2 flex-1 overflow-hidden rounded-full">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="flex-1" style={{ background: colorScale(i / 8) }} />
          ))}
        </div>
        <span>8 bits changed</span>
      </div>

      {/* Byte-level heat row */}
      <div className="mb-4 flex flex-wrap gap-[3px]">
        {diff.bytes.map((byte) => (
          <motion.div
            key={byte.index}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: byte.index * 0.008 }}
            onMouseEnter={() => setHovered(byte.index)}
            onMouseLeave={() => setHovered(null)}
            className="relative h-7 w-7 cursor-default rounded-[4px]"
            style={{ background: colorScale(byte.changedBits / 8) }}
            title={`byte ${byte.index}: ${byte.changedBits}/8 bits changed`}
          >
            {hovered === byte.index && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute -top-9 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-background-elevated px-2 py-1 font-mono text-[10px] shadow-lg"
              >
                byte {byte.index}: {byte.a.toString(16).padStart(2, "0")} → {byte.b.toString(16).padStart(2, "0")}
                <span className="ml-1 text-accent-purple">({byte.changedBits} bits)</span>
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Bit-level grid */}
      <div className="flex flex-wrap gap-[2px]">
        {diff.bytes.map((byte) => {
          const bitsA = byteToBits(byte.a);
          const bitsB = byteToBits(byte.b);
          return (
            <div key={byte.index} className="mb-1 mr-1 flex gap-[1.5px]">
              {bitsA.map((bit, i) => {
                const changed = bit !== bitsB[i];
                return (
                  <motion.span
                    key={i}
                    initial={false}
                    animate={{
                      backgroundColor: changed ? hotColor : "var(--card)",
                      color: changed ? "#fff" : "var(--muted-foreground)",
                    }}
                    transition={{ duration: 0.4 }}
                    className="flex h-3.5 w-3 items-center justify-center rounded-[2px] font-mono text-[8px]"
                  >
                    {bitsB[i]}
                  </motion.span>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

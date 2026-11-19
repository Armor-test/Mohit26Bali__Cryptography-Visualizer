"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

function roundKeyHex(w: number[][], round: number): string {
  const bytes: number[] = [];
  for (let c = 0; c < 4; c++) bytes.push(...w[round * 4 + c]);
  return bytes.map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function KeySchedule({ roundKeys, activeRound }: { roundKeys: number[][]; activeRound: number }) {
  return (
    <div className="flex flex-col gap-1.5">
      {Array.from({ length: 11 }).map((_, round) => {
        const active = round === activeRound;
        return (
          <motion.div
            key={round}
            animate={{
              borderColor: active ? "var(--accent-purple)" : "var(--border)",
              backgroundColor: active ? "rgba(165,107,255,0.08)" : "transparent",
            }}
            className={cn(
              "flex items-center gap-3 rounded-md border px-2.5 py-1.5 font-mono text-[11px]"
            )}
          >
            <span className="w-14 shrink-0 text-muted-foreground">
              round {round}
            </span>
            <span className={active ? "text-accent-purple" : "text-muted"}>
              {roundKeyHex(roundKeys, round)}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

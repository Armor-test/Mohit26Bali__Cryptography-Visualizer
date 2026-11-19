"use client";

import { motion } from "framer-motion";
import type { State } from "@/lib/crypto/aes";
import { cn } from "@/lib/utils";

function hex(b: number) {
  return b.toString(16).padStart(2, "0").toUpperCase();
}

export function StateMatrix({
  state,
  prevState,
  color = "var(--accent-blue)",
  label,
}: {
  state: State;
  prevState?: State | null;
  color?: string;
  label?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      {label && <div className="text-[11px] text-muted-foreground">{label}</div>}
      <div className="grid grid-cols-4 gap-1.5 rounded-lg border border-border bg-card p-3">
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3].map((c) => {
            const value = state[r][c];
            const changed = prevState ? prevState[r][c] !== value : false;
            return (
              <motion.div
                key={`${r}-${c}`}
                animate={{
                  backgroundColor: changed ? color : "var(--background-elevated)",
                  color: changed ? "#fff" : "var(--muted)",
                  scale: changed ? [1, 1.12, 1] : 1,
                }}
                transition={{ duration: 0.35 }}
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-md font-mono text-[11px] font-medium"
                )}
              >
                {hex(value)}
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}

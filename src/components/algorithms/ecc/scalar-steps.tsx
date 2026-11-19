"use client";

import { motion } from "framer-motion";
import type { ScalarMultStep } from "@/lib/crypto/ecc";

export function ScalarSteps({ k, steps }: { k: number; steps: ScalarMultStep[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="mb-1 text-[11px] text-muted-foreground">
        Computing {k}·G via double-and-add ({steps.length} operations instead of {k - 1} additions)
      </div>
      {steps.map((s, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.06 }}
          className="flex items-center justify-between rounded-md border border-border bg-card px-3 py-1.5 font-mono text-[11px]"
        >
          <span
            className={
              s.operation === "double" ? "text-accent-purple" : s.operation === "add" ? "text-accent-blue" : "text-muted-foreground"
            }
          >
            {s.operation === "start" ? "start (O)" : s.operation}
          </span>
          <span className="text-muted">
            {s.result ? `(${s.result.x}, ${s.result.y})` : "O (infinity)"}
          </span>
        </motion.div>
      ))}
    </div>
  );
}

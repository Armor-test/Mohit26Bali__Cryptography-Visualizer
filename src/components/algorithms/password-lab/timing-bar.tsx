"use client";

import { motion } from "framer-motion";

export function TimingBar({ label, ms, color, maxMs }: { label: string; ms: number; color: string; maxMs: number }) {
  const pct = Math.max((ms / maxMs) * 100, ms > 0 ? 1.5 : 0);
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono" style={{ color }}>
          {ms < 1 ? "<1ms" : `${ms.toFixed(1)}ms`}
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-card">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
    </div>
  );
}

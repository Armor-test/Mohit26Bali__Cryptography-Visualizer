"use client";

import { motion, AnimatePresence } from "framer-motion";

export function ByteStrip({ text, bytes }: { text: string; bytes: Uint8Array }) {
  const chars = Array.from(text);
  let byteCursor = 0;
  const groups = chars.map((ch) => {
    const len = new TextEncoder().encode(ch).length;
    const group = Array.from(bytes.slice(byteCursor, byteCursor + len));
    byteCursor += len;
    return { ch, group };
  });

  return (
    <div className="flex flex-wrap gap-2">
      <AnimatePresence>
        {groups.map((g, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.02, duration: 0.3 }}
            className="flex flex-col items-center gap-1 rounded-lg border border-border bg-card px-2 py-1.5"
          >
            <span className="font-mono text-sm text-foreground">
              {g.ch === " " ? "␣" : g.ch}
            </span>
            <div className="flex gap-1">
              {g.group.map((byte, j) => (
                <span
                  key={j}
                  className="rounded bg-background-elevated px-1.5 py-0.5 font-mono text-[10px] text-accent-cyan"
                >
                  {byte.toString(16).padStart(2, "0").toUpperCase()}
                </span>
              ))}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

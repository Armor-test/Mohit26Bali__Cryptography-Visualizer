"use client";

import { motion } from "framer-motion";

function byteToBits(byte: number): string {
  return byte.toString(2).padStart(8, "0");
}

export function BitGrid({ bytes, maxBytes = 24 }: { bytes: Uint8Array; maxBytes?: number }) {
  const shown = Array.from(bytes.slice(0, maxBytes));
  const remaining = bytes.length - shown.length;

  return (
    <div>
      <div className="flex flex-wrap gap-x-3 gap-y-2">
        {shown.map((byte, i) => (
          <div key={i} className="flex gap-[2px]">
            {byteToBits(byte)
              .split("")
              .map((bit, j) => (
                <motion.span
                  key={j}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: (i * 8 + j) * 0.006, duration: 0.2 }}
                  className={`flex h-5 w-4 items-center justify-center rounded-[3px] font-mono text-[10px] ${
                    bit === "1"
                      ? "bg-accent-blue/20 text-accent-blue"
                      : "bg-card text-muted-foreground"
                  }`}
                >
                  {bit}
                </motion.span>
              ))}
          </div>
        ))}
      </div>
      {remaining > 0 && (
        <div className="mt-2 text-[11px] text-muted-foreground">
          + {remaining} more bytes ({remaining * 8} bits)
        </div>
      )}
    </div>
  );
}

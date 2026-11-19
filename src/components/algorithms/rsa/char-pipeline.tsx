"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { RSACharBlock } from "@/lib/crypto/rsa";

export function CharPipeline({
  blocks,
  mode,
}: {
  blocks: RSACharBlock[];
  mode: "encrypt" | "decrypt";
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <AnimatePresence>
        {blocks.map((b, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex flex-col items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-2"
          >
            <span className="font-mono text-sm">{b.char === " " ? "␣" : b.char}</span>
            <span className="font-mono text-[10px] text-muted-foreground">code {b.code}</span>
            <div className="text-[9px] text-muted-foreground">↓ m^e mod n</div>
            <span
              className="rounded bg-accent-purple/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-accent-purple"
            >
              {b.cipher}
            </span>
            {mode === "decrypt" && (
              <>
                <div className="text-[9px] text-muted-foreground">↓ c^d mod n</div>
                <span className="rounded bg-accent-green/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-accent-green">
                  {b.decryptedChar === " " ? "␣" : b.decryptedChar}
                </span>
              </>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

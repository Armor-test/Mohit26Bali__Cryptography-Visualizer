"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { computeHash, HASH_ALGORITHMS, type HashAlgorithm } from "@/lib/crypto/hash-engine";
import { cn } from "@/lib/utils";

const SECURITY: Record<HashAlgorithm, { secure: boolean; note: string }> = {
  "SHA-256": { secure: true, note: "Widely used, no known practical attacks (Bitcoin, TLS, Git)." },
  "SHA-512": { secure: true, note: "Same family as SHA-256, larger output, slightly faster on 64-bit hardware." },
  "SHA-1": { secure: false, note: "Broken since 2017 (SHAttered) — collisions are practical to produce." },
  "MD5": { secure: false, note: "Broken since 2004 — collisions can be generated in seconds." },
};

const MAX_BITS = 512;

export function HashCompare() {
  const [input, setInput] = useState("CryptoLab");
  const [results, setResults] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    Promise.all(HASH_ALGORITHMS.map((a) => computeHash(input, a.id))).then((all) => {
      if (cancelled) return;
      const next: Record<string, string> = {};
      all.forEach((r) => (next[r.algorithm] = r.digest));
      setResults(next);
    });
    return () => {
      cancelled = true;
    };
  }, [input]);

  return (
    <div>
      <div className="mb-5">
        <label className="mb-2 block text-xs font-medium text-muted">Shared input</label>
        <Textarea value={input} onChange={(e) => setInput(e.target.value.slice(0, 80))} rows={2} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {HASH_ALGORITHMS.map((a, i) => {
          const sec = SECURITY[a.id];
          const digest = results[a.id];
          return (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="rounded-xl border border-border bg-background-elevated p-5"
            >
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold">{a.id}</h3>
                <span
                  className={cn(
                    "flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
                    sec.secure ? "bg-accent-green/15 text-accent-green" : "bg-red-500/15 text-red-400"
                  )}
                >
                  {sec.secure ? <ShieldCheck size={11} /> : <AlertTriangle size={11} />}
                  {sec.secure ? "secure" : "broken"}
                </span>
              </div>

              <div className="mb-3">
                <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>{a.outputBits}-bit output</span>
                  <span>{a.outputBits / 4} hex chars</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-card">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(a.outputBits / MAX_BITS) * 100}%` }}
                    transition={{ duration: 0.5, delay: i * 0.06 }}
                    className={cn("h-full rounded-full", sec.secure ? "bg-accent-green" : "bg-red-400")}
                  />
                </div>
              </div>

              <div className="mb-3 min-h-[2.5rem] break-all rounded-lg bg-card p-2.5 font-mono text-xs text-muted">
                {digest ?? "computing…"}
              </div>

              <p className="text-[11px] leading-relaxed text-muted-foreground">{sec.note}</p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

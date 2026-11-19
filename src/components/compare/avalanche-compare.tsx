"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Textarea } from "@/components/ui/textarea";
import { BitHeatmap } from "@/components/algorithms/avalanche/bit-heatmap";
import { StatCounter } from "@/components/algorithms/avalanche/stat-counter";
import { computeHash, HASH_ALGORITHMS, type HashAlgorithm } from "@/lib/crypto/hash-engine";
import { diffDigests } from "@/lib/crypto/avalanche";
import { cn } from "@/lib/utils";

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substring(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

export function AvalancheCompare() {
  const [textA, setTextA] = useState("The quick brown fox");
  const [textB, setTextB] = useState("The quick brown fex");
  const [algorithm, setAlgorithm] = useState<HashAlgorithm>("SHA-256");
  const [digestA, setDigestA] = useState<string | null>(null);
  const [digestB, setDigestB] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([computeHash(textA, algorithm), computeHash(textB, algorithm)]).then(([a, b]) => {
      if (cancelled) return;
      setDigestA(a.digest);
      setDigestB(b.digest);
    });
    return () => {
      cancelled = true;
    };
  }, [textA, textB, algorithm]);

  const diff = digestA && digestB ? diffDigests(hexToBytes(digestA), hexToBytes(digestB)) : null;

  return (
    <div>
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-xs font-medium text-muted">Message A</label>
          <Textarea value={textA} onChange={(e) => setTextA(e.target.value.slice(0, 80))} rows={2} />
        </div>
        <div>
          <label className="mb-2 block text-xs font-medium text-muted">Message B</label>
          <Textarea value={textB} onChange={(e) => setTextB(e.target.value.slice(0, 80))} rows={2} />
        </div>
      </div>

      <div className="mb-6 flex items-center gap-1 rounded-xl border border-border bg-background-elevated p-1.5">
        {HASH_ALGORITHMS.map((a) => (
          <button
            key={a.id}
            onClick={() => setAlgorithm(a.id)}
            className={cn(
              "relative flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-colors",
              algorithm === a.id ? "text-foreground" : "text-muted hover:text-foreground"
            )}
          >
            {algorithm === a.id && (
              <motion.div
                layoutId="avalanche-compare-algo"
                className="absolute inset-0 rounded-lg bg-card"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative z-10">{a.id}</span>
          </button>
        ))}
      </div>

      {diff && (
        <>
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCounter
              value={diff.percentage}
              label="Bits changed"
              color="var(--accent-purple)"
            />
            <StatCounter
              value={diff.changedBits}
              suffix=""
              label={`Bits out of ${diff.totalBits}`}
              color="var(--accent-blue)"
            />
            <StatCounter
              value={50 - Math.abs(50 - diff.percentage)}
              label="Distance from ideal 50%"
              color="var(--accent-green)"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-background-elevated p-4">
              <div className="mb-1 text-[11px] font-medium text-muted-foreground">Digest A</div>
              <div className="break-all font-mono text-xs" style={{ color: "var(--accent-blue)" }}>
                {digestA}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-background-elevated p-4">
              <div className="mb-1 text-[11px] font-medium text-muted-foreground">Digest B</div>
              <div className="break-all font-mono text-xs" style={{ color: "var(--accent-purple)" }}>
                {digestB}
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-border bg-background-elevated p-5">
            <BitHeatmap diff={diff} />
          </div>
        </>
      )}
    </div>
  );
}

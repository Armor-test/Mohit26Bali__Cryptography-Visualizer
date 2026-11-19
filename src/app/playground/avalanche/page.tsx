"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { PanelHeader } from "@/components/playground/panel-header";
import { BitHeatmap } from "@/components/algorithms/avalanche/bit-heatmap";
import { DigestDiff } from "@/components/algorithms/avalanche/digest-diff";
import { StatCounter } from "@/components/algorithms/avalanche/stat-counter";
import { AITutorPanel } from "@/components/ai/ai-tutor-panel";
import { useAITutor } from "@/components/ai/use-ai-tutor";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { computeHash, HASH_ALGORITHMS, type HashAlgorithm } from "@/lib/crypto/hash-engine";
import { diffDigests } from "@/lib/crypto/avalanche";
import { cn } from "@/lib/utils";

export default function AvalanchePage() {
  const [inputA, setInputA] = useState("CryptoLab");
  const [inputB, setInputB] = useState("CryptoLaB");
  const [algorithm, setAlgorithm] = useState<HashAlgorithm>("SHA-256");
  const [digestA, setDigestA] = useState("");
  const [digestB, setDigestB] = useState("");
  const [rightTab, setRightTab] = useState("controls");
  const tutor = useAITutor();

  useEffect(() => {
    let cancelled = false;
    Promise.all([computeHash(inputA, algorithm), computeHash(inputB, algorithm)]).then(
      ([a, b]) => {
        if (cancelled) return;
        setDigestA(a.digest);
        setDigestB(b.digest);
      }
    );
    return () => {
      cancelled = true;
    };
  }, [inputA, inputB, algorithm]);

  const bytesA = digestA.match(/.{1,2}/g)?.map((h) => parseInt(h, 16)) ?? [];
  const bytesB = digestB.match(/.{1,2}/g)?.map((h) => parseInt(h, 16)) ?? [];
  const diff = diffDigests(new Uint8Array(bytesA), new Uint8Array(bytesB));

  return (
    <div className="flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      <div className="flex flex-1 flex-col overflow-y-auto">
        <PanelHeader
          title="Avalanche Effect"
          subtitle="Change one character and watch how far the ripple spreads through the hash."
        />

        <div className="flex flex-1 flex-col gap-6 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <StatCounter
              value={diff.percentage}
              label={`${diff.changedBits} of ${diff.totalBits} bits changed`}
              color="var(--accent-purple)"
            />
            <StatCounter
              value={diff.changedBits}
              suffix=""
              label={`Hamming distance (out of ${diff.totalBits} bits)`}
              color="var(--accent-cyan)"
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-background-elevated p-5"
          >
            <h3 className="mb-1 font-display text-sm font-semibold">Bit-diff heatmap</h3>
            <p className="mb-4 text-xs text-muted-foreground">
              Each square is one byte of the digest. Brighter squares changed
              more bits between the two hashes — a good hash should look
              almost entirely bright even for a one-character input change.
            </p>
            <BitHeatmap diff={diff} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-xl border border-border bg-background-elevated p-5"
          >
            <h3 className="mb-3 font-display text-sm font-semibold">Digest comparison</h3>
            <DigestDiff digestA={digestA} digestB={digestB} />
          </motion.div>
        </div>
      </div>

      <aside className="flex w-full shrink-0 flex-col border-t border-border bg-background-elevated lg:w-96 lg:overflow-hidden lg:border-l lg:border-t-0">
        <Tabs value={rightTab} onValueChange={setRightTab} className="flex flex-1 flex-col lg:overflow-hidden">
          <div className="border-b border-border px-4 py-3">
            <TabsList>
              <TabsTrigger value="controls">Controls</TabsTrigger>
              <TabsTrigger value="explain">Explain</TabsTrigger>
              <TabsTrigger value="ai-tutor">
                <Sparkles size={12} className="mr-1 inline" />
                AI
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 p-5 lg:overflow-y-auto">
            <TabsContent value="controls" className="flex flex-col gap-6">
              <div>
                <label className="mb-2 block text-xs font-medium text-muted">Input A</label>
                <Textarea
                  value={inputA}
                  onChange={(e) => setInputA(e.target.value.slice(0, 80))}
                  rows={2}
                  placeholder="First input..."
                />
              </div>
              <div>
                <label className="mb-2 block text-xs font-medium text-muted">Input B</label>
                <Textarea
                  value={inputB}
                  onChange={(e) => setInputB(e.target.value.slice(0, 80))}
                  rows={2}
                  placeholder="Second input..."
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-muted">Algorithm</label>
                <div className="grid grid-cols-2 gap-2">
                  {HASH_ALGORITHMS.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => setAlgorithm(a.id)}
                      className={cn(
                        "rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors",
                        algorithm === a.id
                          ? "border-accent-purple bg-accent-purple/10 text-accent-purple"
                          : "border-border bg-card text-muted hover:text-foreground"
                      )}
                    >
                      {a.id}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setInputB(inputA)}
                className="rounded-lg border border-border bg-card px-3 py-2.5 text-xs text-muted transition-colors hover:text-foreground"
              >
                Reset B to match A (0% difference)
              </button>
            </TabsContent>

            <TabsContent value="explain" className="flex flex-col gap-4 text-sm leading-relaxed text-muted">
              <p>
                The avalanche effect is the property that a tiny change in
                input — even a single flipped bit — should completely and
                unpredictably change the output. A good hash function
                changes roughly half of the output bits for any single-bit
                input change.
              </p>
              <p>
                This is why hashes can&apos;t be &quot;nudged&quot; toward a
                target value: there&apos;s no gradual path from one digest to
                a similar one. Every small step is a completely different
                destination.
              </p>
              <div className="rounded-lg border border-accent-cyan/30 bg-accent-cyan/5 p-3 text-xs text-foreground/80">
                Try changing just the capitalization of one letter — the
                digests should still look completely unrelated.
              </div>
            </TabsContent>

            <TabsContent value="ai-tutor" className="h-full">
              <AITutorPanel
                tutor={tutor}
                context={{
                  algorithm: `${algorithm} avalanche comparison`,
                  stage: "overview",
                  details: `Input A: "${inputA}", Input B: "${inputB}". ${diff.changedBits} of ${diff.totalBits} bits differ (${diff.percentage.toFixed(1)}%).`,
                }}
                suggestions={["Why does ~50% change indicate a good hash?", "What would a weak hash look like here?"]}
              />
            </TabsContent>
          </div>
        </Tabs>
      </aside>
    </div>
  );
}

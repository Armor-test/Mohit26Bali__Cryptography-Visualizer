"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PanelHeader } from "@/components/playground/panel-header";
import { ByteStrip } from "@/components/algorithms/hash/byte-strip";
import { BitGrid } from "@/components/algorithms/hash/bit-grid";
import { PaddingView } from "@/components/algorithms/hash/padding-view";
import { CompressionView } from "@/components/algorithms/hash/compression-view";
import { DigestOutput } from "@/components/algorithms/hash/digest-output";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Sparkles } from "lucide-react";
import { AITutorPanel } from "@/components/ai/ai-tutor-panel";
import { useAITutor } from "@/components/ai/use-ai-tutor";
import { computeHash, HASH_ALGORITHMS, HASH_PADDING, type HashAlgorithm, type HashResult } from "@/lib/crypto/hash-engine";
import { cn } from "@/lib/utils";

const STAGES = [
  { id: "encode", label: "UTF-8 Encoding" },
  { id: "binary", label: "Binary" },
  { id: "padding", label: "Padding" },
  { id: "compression", label: "Compression" },
  { id: "digest", label: "Hash" },
] as const;

export default function HashingPage() {
  const [input, setInput] = useState("CryptoLab");
  const [algorithm, setAlgorithm] = useState<HashAlgorithm>("SHA-256");
  const [result, setResult] = useState<HashResult | null>(null);
  const [stage, setStage] = useState<(typeof STAGES)[number]["id"]>("encode");
  const [rightTab, setRightTab] = useState("controls");
  const tutor = useAITutor();

  useEffect(() => {
    let cancelled = false;
    computeHash(input, algorithm).then((r) => {
      if (!cancelled) setResult(r);
    });
    return () => {
      cancelled = true;
    };
  }, [input, algorithm]);

  const stageIndex = STAGES.findIndex((s) => s.id === stage);

  return (
    <div className="flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      <div className="flex flex-1 flex-col overflow-y-auto">
        <PanelHeader
          title="Hash Playground"
          subtitle="Follow a message from raw text to a fixed-size digest, block by block."
        />

        <div className="flex flex-1 flex-col gap-6 p-6">
          {/* Stage stepper */}
          <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-border bg-background-elevated p-1.5">
            {STAGES.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setStage(s.id)}
                className={cn(
                  "relative flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium transition-colors",
                  stage === s.id ? "text-foreground" : "text-muted hover:text-foreground"
                )}
              >
                {stage === s.id && (
                  <motion.div
                    layoutId="hash-stage-active"
                    className="absolute inset-0 rounded-lg bg-card"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative z-10">
                  {i + 1}. {s.label}
                </span>
              </button>
            ))}
          </div>

          {!result ? (
            <div className="text-sm text-muted-foreground">Computing…</div>
          ) : (
            <motion.div
              key={stage + algorithm}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="rounded-xl border border-border bg-background-elevated p-5"
            >
              {stage === "encode" && (
                <>
                  <h3 className="mb-1 font-display text-sm font-semibold">Text → UTF-8 bytes</h3>
                  <p className="mb-4 text-xs text-muted-foreground">
                    Each character becomes one or more bytes. ASCII letters take a
                    single byte; other Unicode characters can take up to four.
                  </p>
                  <ByteStrip text={input} bytes={result.messageBytes} />
                </>
              )}

              {stage === "binary" && (
                <>
                  <h3 className="mb-1 font-display text-sm font-semibold">Bytes → Binary</h3>
                  <p className="mb-4 text-xs text-muted-foreground">
                    Every byte is 8 bits. This is the raw bit stream the hash
                    function actually operates on.
                  </p>
                  <BitGrid bytes={result.messageBytes} />
                </>
              )}

              {stage === "padding" && (
                <>
                  <h3 className="mb-1 font-display text-sm font-semibold">Padding to a block boundary</h3>
                  <p className="mb-4 text-xs text-muted-foreground">
                    A single &apos;1&apos; bit, then zeros, then the original
                    message length are appended so the total length is a clean
                    multiple of {HASH_PADDING[algorithm].blockBytes * 8} bits.
                  </p>
                  <PaddingView
                    messageLen={result.messageBytes.length}
                    paddedBytes={result.paddedBytes}
                    blockSize={HASH_PADDING[algorithm].blockBytes}
                    lengthFieldBytes={HASH_PADDING[algorithm].lengthBytes}
                    littleEndian={HASH_PADDING[algorithm].littleEndian}
                  />
                </>
              )}

              {stage === "compression" && (
                <>
                  <h3 className="mb-1 font-display text-sm font-semibold">Compression</h3>
                  {result.trace ? (
                    <>
                      <p className="mb-4 text-xs text-muted-foreground">
                        Each 512-bit block runs through 64 rounds that mix the
                        message into eight 32-bit working registers.
                      </p>
                      <CompressionView key={result.digest} trace={result.trace} />
                    </>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      {algorithm} processes the padded message through its own
                      internal compression rounds (not animated in detail here —
                      that level of trace is currently available for SHA-256
                      only). The digest below is the real, correctly computed
                      output.
                    </p>
                  )}
                </>
              )}

              {stage === "digest" && (
                <>
                  <h3 className="mb-1 font-display text-sm font-semibold">Final digest</h3>
                  <p className="mb-4 text-xs text-muted-foreground">
                    The working registers from the last block are concatenated
                    into the final, fixed-length hash.
                  </p>
                  <DigestOutput digest={result.digest} label={algorithm} />
                </>
              )}
            </motion.div>
          )}

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <button
              disabled={stageIndex === 0}
              onClick={() => setStage(STAGES[stageIndex - 1].id)}
              className="disabled:opacity-30"
            >
              ← Previous
            </button>
            <button
              disabled={stageIndex === STAGES.length - 1}
              onClick={() => setStage(STAGES[stageIndex + 1].id)}
              className="disabled:opacity-30"
            >
              Next →
            </button>
          </div>
        </div>
      </div>

      {/* Right panel */}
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
                <label className="mb-2 block text-xs font-medium text-muted">Input</label>
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value.slice(0, 120))}
                  rows={3}
                  placeholder="Type something to hash..."
                />
                <div className="mt-1 text-right text-[11px] text-muted-foreground">
                  {input.length}/120
                </div>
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
                          ? "border-accent-blue bg-accent-blue/10 text-accent-blue"
                          : "border-border bg-card text-muted hover:text-foreground"
                      )}
                    >
                      {a.id}
                      <div className="text-[10px] font-normal text-muted-foreground">
                        {a.outputBits}-bit output
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {result && (
                <div className="rounded-lg border border-border bg-card p-4">
                  <div className="mb-1 text-xs font-medium text-muted">Digest</div>
                  <div className="break-all font-mono text-xs text-accent-green">
                    {result.digest}
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="explain" className="flex flex-col gap-4 text-sm leading-relaxed text-muted">
              <p>
                A hash function turns any input into a fixed-size fingerprint.
                The same input always produces the same output, but even a
                one-character change scrambles the result completely — an idea
                explored further in the Avalanche Effect module.
              </p>
              <p>
                SHA-256 processes data in 512-bit blocks. Each block runs
                through 64 rounds of bitwise mixing (rotations, XORs, and
                modular addition) that combine the message with round
                constants derived from prime numbers.
              </p>
              <div className="rounded-lg border border-accent-purple/30 bg-accent-purple/5 p-3 text-xs text-foreground/80">
                MD5 and SHA-1 are cryptographically broken — both have known
                collision attacks — and should not be used for security today.
                They remain here for comparison and historical context.
              </div>
            </TabsContent>

            <TabsContent value="ai-tutor" className="h-full">
              <AITutorPanel
                tutor={tutor}
                context={{
                  algorithm: `${algorithm} hashing`,
                  stage,
                  details: `Input: "${input}". Current stage: ${stage}. Digest so far: ${result?.digest ?? "not computed yet"}.`,
                }}
                suggestions={["Why is padding needed?", "What makes SHA-256 hard to reverse?"]}
              />
            </TabsContent>
          </div>
        </Tabs>
      </aside>
    </div>
  );
}

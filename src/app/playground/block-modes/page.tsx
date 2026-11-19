"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, ShieldCheck, Shuffle, Sparkles } from "lucide-react";
import { PanelHeader } from "@/components/playground/panel-header";
import { PatternGrid } from "@/components/algorithms/block-modes/pattern-grid";
import { AITutorPanel } from "@/components/ai/ai-tutor-panel";
import { useAITutor } from "@/components/ai/use-ai-tutor";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { InfoTerm } from "@/components/ui/info-term";
import {
  PATTERNS,
  bitmapToBlocks,
  encryptECB,
  encryptCBC,
  randomBytes16,
} from "@/lib/crypto/block-modes";
import { bytesToHex } from "@/lib/crypto/aes";
import { cn } from "@/lib/utils";

const PATTERN_NAMES = Object.keys(PATTERNS) as (keyof typeof PATTERNS)[];

export default function BlockModesPage() {
  const [patternName, setPatternName] = useState<keyof typeof PATTERNS>("padlock");
  // Deterministic placeholders on first render (server and client must
  // match); real random key/IV are assigned client-side on mount.
  const [key, setKey] = useState<number[]>(() => new Array(16).fill(0));
  const [iv, setIv] = useState<number[]>(() => new Array(16).fill(0));
  const [generation, setGeneration] = useState(0);
  const [rightTab, setRightTab] = useState("controls");
  const tutor = useAITutor();

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- intentional client-only randomization to avoid SSR/client mismatch */
    setKey(randomBytes16());
    setIv(randomBytes16());
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const bitmap = PATTERNS[patternName];
  const cols = bitmap[0].length;

  const blocks = useMemo(() => bitmapToBlocks(bitmap), [bitmap]);
  const ecbBlocks = useMemo(() => encryptECB(blocks, key), [blocks, key]);
  const cbcBlocks = useMemo(() => encryptCBC(blocks, key, iv), [blocks, key, iv]);

  const regenerate = () => {
    setKey(randomBytes16());
    setIv(randomBytes16());
    setGeneration((g) => g + 1);
  };

  const explainCurrentView = () => {
    setRightTab("ai-tutor");
    tutor.explainPause({
      algorithm: "AES block cipher modes",
      stage: "ECB vs CBC comparison",
      details: `Pattern: ${patternName}, ${blocks.length} blocks. ECB encrypts each block independently with the same key, so identical plaintext blocks (the pattern's repeated 0x00/0xFF tiles) always produce identical ciphertext blocks — the shape leaks through as repeated colors. CBC XORs each block with the previous ciphertext block (starting from a random IV) before encrypting, so identical plaintext blocks produce completely different ciphertext — the output looks like uniform noise.`,
    });
  };

  return (
    <div className="flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      <div className="flex flex-1 flex-col overflow-y-auto">
        <PanelHeader
          title="Block Cipher Modes"
          subtitle="The same AES engine, two very different outcomes — this is why the mode of operation matters as much as the cipher itself."
        />

        <div className="flex flex-1 flex-col gap-6 p-6">
          <div className="flex flex-wrap items-center gap-2">
            {PATTERN_NAMES.map((name) => (
              <button
                key={name}
                onClick={() => setPatternName(name)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-medium capitalize transition-colors",
                  patternName === name
                    ? "border-accent-blue bg-accent-blue/10 text-accent-blue"
                    : "border-border bg-card text-muted hover:text-foreground"
                )}
              >
                {name}
              </button>
            ))}
            <Button size="sm" variant="outline" onClick={regenerate}>
              <Shuffle size={13} /> New key + IV
            </Button>
            <button onClick={explainCurrentView} className="ml-auto flex items-center gap-1 text-xs text-accent-purple">
              <Sparkles size={13} /> Explain this
            </button>
          </div>

          <motion.div
            key={generation}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-background-elevated p-6"
          >
            <div className="flex flex-wrap items-start justify-center gap-8">
              <PatternGrid bitmap={bitmap} cols={cols} label="Original pattern" labelColor="var(--muted-foreground)" />
              <PatternGrid blocks={ecbBlocks} cols={cols} label="AES-ECB encrypted" labelColor="#f87171" />
              <PatternGrid blocks={cbcBlocks} cols={cols} label="AES-CBC encrypted" labelColor="var(--accent-green)" />
            </div>

            <div className="mx-auto mt-6 flex max-w-2xl flex-col gap-3 sm:flex-row">
              <div className="flex flex-1 items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/5 p-3 text-xs text-red-400">
                <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                <span>
                  <strong>ECB leaks the pattern.</strong> Every identical
                  plaintext block encrypts to the identical ciphertext block,
                  every time, with any key — so the shape survives
                  encryption in different colors.
                </span>
              </div>
              <div className="flex flex-1 items-start gap-2 rounded-lg border border-accent-green/30 bg-accent-green/5 p-3 text-xs text-accent-green">
                <ShieldCheck size={15} className="mt-0.5 shrink-0" />
                <span>
                  <strong>CBC hides it completely.</strong> Chaining each
                  block with the previous ciphertext means identical
                  plaintext blocks produce entirely different output.
                </span>
              </div>
            </div>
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
              <div className="rounded-lg border border-border bg-card p-4">
                <div className="mb-1 text-xs font-medium text-muted">AES key</div>
                <div className="break-all font-mono text-xs text-accent-blue">{bytesToHex(key)}</div>
              </div>
              <div className="rounded-lg border border-border bg-card p-4">
                <InfoTerm
                  title="What is an IV?"
                  explanation="The Initialization Vector randomizes the very first block's chaining input. Without it, encrypting the same message twice with the same key would always produce the same CBC ciphertext — an IV (sent alongside the ciphertext, it doesn't need to be secret) makes every encryption unique even for identical messages."
                >
                  <div className="mb-1 text-xs font-medium text-muted">Initialization Vector (CBC only)</div>
                </InfoTerm>
                <div className="break-all font-mono text-xs text-accent-green">{bytesToHex(iv)}</div>
              </div>
              <p className="text-xs text-muted-foreground">
                {blocks.length} blocks total ({blocks.length * 16} bytes).
                Every tile is either an all-0x00 or all-0xFF 16-byte block —
                deliberately maximizing duplicate plaintext blocks to make
                the ECB weakness obvious.
              </p>
            </TabsContent>

            <TabsContent value="explain" className="flex flex-col gap-4 text-sm leading-relaxed text-muted">
              <p>
                A block cipher like AES only knows how to encrypt one fixed-size
                block at a time. A <span className="text-foreground">mode of
                operation</span> is the recipe for using it on messages longer
                than one block — and the recipe matters enormously.
              </p>
              <p>
                <span className="text-foreground">ECB</span> (Electronic
                Codebook) encrypts each block independently. It&apos;s simple
                and parallelizable, but identical plaintext blocks always
                produce identical ciphertext blocks — as the image on the
                left shows, structure in the input leaks straight through.
              </p>
              <p>
                <span className="text-foreground">CBC</span> (Cipher Block
                Chaining) XORs each plaintext block with the previous
                ciphertext block before encrypting, seeded by a random IV
                for the first block. This destroys repeating patterns, but
                it&apos;s sequential (can&apos;t parallelize encryption) and
                doesn&apos;t protect against tampering — a corrupted
                ciphertext block still decrypts to something, just garbage.
              </p>
              <div className="rounded-lg border border-accent-cyan/30 bg-accent-cyan/5 p-3 text-xs text-foreground/80">
                <strong>GCM</strong> (Galois/Counter Mode) — used by TLS 1.3
                and most modern systems — improves on both: it&apos;s
                parallelizable like a counter mode, and it adds an
                authentication tag so tampering is detected rather than
                silently producing garbage. It&apos;s not visualized here
                since its authentication math is a module of its own, but
                it&apos;s what you should actually reach for in production.
              </div>
              <div>
                <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Security notes
                </h4>
                <p>
                  ECB should essentially never be used for anything beyond a
                  single block. This exact pattern-leak problem has caused
                  real vulnerabilities — famously, encrypted BMP images
                  where the ECB-ciphertext still clearly showed the original
                  picture.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="ai-tutor" className="h-full">
              <AITutorPanel
                tutor={tutor}
                context={{
                  algorithm: "AES block cipher modes",
                  stage: "ECB vs CBC",
                  details: `Pattern: ${patternName}. Key: ${bytesToHex(key)}. IV: ${bytesToHex(iv)}. ${blocks.length} blocks.`,
                }}
                suggestions={["Why doesn't CBC protect against tampering?", "How is GCM different from CBC?"]}
              />
            </TabsContent>
          </div>
        </Tabs>
      </aside>
    </div>
  );
}

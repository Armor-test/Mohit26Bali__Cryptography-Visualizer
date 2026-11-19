"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { PanelHeader } from "@/components/playground/panel-header";
import { StateMatrix } from "@/components/algorithms/aes/state-matrix";
import { KeySchedule } from "@/components/algorithms/aes/key-schedule";
import { AITutorPanel } from "@/components/ai/ai-tutor-panel";
import { useAITutor } from "@/components/ai/use-ai-tutor";
import { PlaybackBar } from "@/components/playback/playback-bar";
import { usePlayback } from "@/hooks/use-playback";
import { Textarea } from "@/components/ui/textarea";
import { InfoTerm } from "@/components/ui/info-term";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  aesEncryptTrace,
  buildOperations,
  bytesToHex,
  textToBlock,
  keyPhraseToKey,
  type State,
} from "@/lib/crypto/aes";

const STEP_INFO: Record<string, { title: string; description: string; color: string }> = {
  AddRoundKey: {
    title: "AddRoundKey",
    description: "Every byte of the state is XORed with the corresponding byte of this round's key.",
    color: "var(--accent-blue)",
  },
  SubBytes: {
    title: "SubBytes",
    description: "Each byte is independently replaced using a fixed substitution table (the S-box) — the only non-linear step in AES.",
    color: "var(--accent-purple)",
  },
  ShiftRows: {
    title: "ShiftRows",
    description: "Each row of the state is cyclically shifted left — row 0 by 0, row 1 by 1, row 2 by 2, row 3 by 3 bytes.",
    color: "var(--accent-green)",
  },
  MixColumns: {
    title: "MixColumns",
    description: "Each column is multiplied by a fixed matrix in GF(2⁸), spreading each byte's influence across the whole column.",
    color: "var(--accent-cyan)",
  },
};

export default function AESPage() {
  const [plaintext, setPlaintext] = useState("Attack at dawn!!");
  const [keyPhrase, setKeyPhrase] = useState("cryptolab-aes-1");
  const [rightTab, setRightTab] = useState("controls");
  const tutor = useAITutor();

  const plainBlock = useMemo(() => textToBlock(plaintext), [plaintext]);
  const keyBlock = useMemo(() => keyPhraseToKey(keyPhrase), [keyPhrase]);
  const trace = useMemo(() => aesEncryptTrace(plainBlock, keyBlock), [plainBlock, keyBlock]);
  const operations = useMemo(() => buildOperations(trace), [trace]);

  const player = usePlayback({
    totalFrames: operations.length,
    frameDurationMs: 900,
  });

  const op = operations[player.frame];
  const prevState: State = player.frame === 0 ? trace.input : operations[player.frame - 1].state;
  const info = STEP_INFO[op.step];

  const explainCurrentStep = () => {
    setRightTab("ai-tutor");
    tutor.explainPause({
      algorithm: "AES-128",
      stage: `Round ${op.round}, ${op.step}`,
      details: `${info.description} State before: ${bytesToHex(prevState.flat())}. State after: ${bytesToHex(op.state.flat())}.`,
    });
  };

  return (
    <div className="flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      <div className="flex flex-1 flex-col overflow-y-auto">
        <PanelHeader
          title="AES-128"
          subtitle="The block cipher behind TLS, disk encryption, and most of the internet's symmetric crypto."
        />

        <div className="flex flex-1 flex-col gap-6 p-6">
          <div className="flex items-center gap-2">
            <PlaybackBar
              playing={player.playing}
              onToggle={player.toggle}
              onNext={player.next}
              onPrev={player.prev}
              onReplay={player.replay}
              speed={player.speed}
              onSpeedChange={player.setSpeed}
              frame={player.frame}
              totalFrames={operations.length}
              disableNext={player.isAtEnd}
              disablePrev={player.isAtStart}
              label={`round ${op.round}/10 · ${op.step}`}
            />
            <button onClick={explainCurrentStep} className="flex items-center gap-1 text-xs text-accent-purple">
              <Sparkles size={13} /> Explain this
            </button>
          </div>

          <motion.div
            key={player.frame}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-background-elevated p-5"
          >
            <div className="mb-1 flex items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                style={{ background: `${info.color}22`, color: info.color }}
              >
                Round {op.round}
              </span>
              <h3 className="font-display text-sm font-semibold">{info.title}</h3>
            </div>
            <p className="mb-5 text-xs text-muted-foreground">{info.description}</p>

            <div className="flex flex-wrap items-center justify-center gap-6">
              <StateMatrix state={prevState} label="before" />
              <ArrowRight size={20} className="text-muted-foreground" />
              <StateMatrix state={op.state} prevState={prevState} color={info.color} label="after" />
            </div>

            {player.isAtEnd && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 rounded-lg border border-accent-green/40 bg-accent-green/5 p-4 text-center"
              >
                <div className="mb-1 text-xs font-medium text-accent-green">Final ciphertext (128 bits)</div>
                <div className="break-all font-mono text-sm text-accent-green">{bytesToHex(trace.outputBytes)}</div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>

      <aside className="flex w-full shrink-0 flex-col border-t border-border bg-background-elevated lg:w-96 lg:overflow-hidden lg:border-l lg:border-t-0">
        <Tabs value={rightTab} onValueChange={setRightTab} className="flex flex-1 flex-col lg:overflow-hidden">
          <div className="border-b border-border px-4 py-3">
            <TabsList>
              <TabsTrigger value="controls">Controls</TabsTrigger>
              <TabsTrigger value="keys">Key schedule</TabsTrigger>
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
                <label className="mb-2 block text-xs font-medium text-muted">
                  Plaintext (first 16 bytes used)
                </label>
                <Textarea
                  value={plaintext}
                  onChange={(e) => setPlaintext(e.target.value.slice(0, 16))}
                  rows={2}
                  placeholder="Exactly one 16-byte block..."
                />
                <div className="mt-1 text-right text-[11px] text-muted-foreground">
                  {new TextEncoder().encode(plaintext).length}/16 bytes
                </div>
              </div>

              <div>
                <InfoTerm
                  title="Why does the key need to be exactly 16 bytes?"
                  explanation="AES-128 uses a 128-bit (16-byte) key by definition — that's what makes it 'AES-128' rather than AES-192 or AES-256. The key schedule expands these 16 bytes into 11 separate 16-byte round keys, one per round."
                >
                  <label className="mb-2 block text-xs font-medium text-muted">Key phrase (16 bytes)</label>
                </InfoTerm>
                <Textarea
                  value={keyPhrase}
                  onChange={(e) => setKeyPhrase(e.target.value.slice(0, 16))}
                  rows={1}
                  placeholder="Exactly 16 characters..."
                />
                <div className="mt-1 text-right text-[11px] text-muted-foreground">
                  {new TextEncoder().encode(keyPhrase).length}/16 bytes · {bytesToHex(keyBlock)}
                </div>
              </div>

              <div className="rounded-lg border border-border bg-card p-4">
                <div className="mb-1 text-xs font-medium text-muted">Ciphertext so far</div>
                <div className="break-all font-mono text-sm text-accent-blue">
                  {bytesToHex(op.state.flat())}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="keys" className="flex flex-col gap-3">
              <p className="text-xs text-muted-foreground">
                The key schedule expands the original 16-byte key into 11
                round keys — one used before round 1, and one after each of
                the 10 rounds.
              </p>
              <KeySchedule roundKeys={trace.roundKeys} activeRound={op.round} />
            </TabsContent>

            <TabsContent value="explain" className="flex flex-col gap-4 text-sm leading-relaxed text-muted">
              <p>
                AES-128 encrypts one 16-byte block at a time through 10
                rounds. Each round (except the last) applies four
                transformations in sequence: a non-linear byte substitution
                (SubBytes), a row shift (ShiftRows), a column mixing
                (MixColumns), and an XOR with that round&apos;s key
                (AddRoundKey). The final round skips MixColumns.
              </p>
              <p>
                Unlike Caesar — where the whole message shifts by a single
                predictable amount — AES mixes every bit of the block with
                every other bit across the rounds, so a one-bit change in
                the input or key cascades into a completely different
                ciphertext (the same avalanche property explored in the Hash
                Playground).
              </p>
              <div className="rounded-lg border border-accent-blue/30 bg-accent-blue/5 p-3 text-xs text-foreground/80">
                This implementation is real AES-128 — it was checked against
                the official FIPS-197 test vectors, not simplified for the
                demo.
              </div>
              <div>
                <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Security notes
                </h4>
                <p>
                  This page runs AES on a single block (ECB-style) purely to
                  show the algorithm&apos;s internals. Real systems never
                  encrypt multiple blocks this way — identical plaintext
                  blocks would produce identical ciphertext blocks, leaking
                  patterns. Production use requires a proper mode of
                  operation (CBC, GCM, etc.) with a random IV.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="ai-tutor" className="h-full">
              <AITutorPanel
                tutor={tutor}
                context={{
                  algorithm: "AES-128",
                  stage: `Round ${op.round}, ${op.step}`,
                  details: `Key: "${keyPhrase}" (${bytesToHex(keyBlock)}). Plaintext block: "${plaintext}" (${bytesToHex(plainBlock)}). Current state: ${bytesToHex(op.state.flat())}.`,
                }}
                suggestions={["Why is SubBytes the only non-linear step?", "What happens if I encrypt the same block twice?"]}
              />
            </TabsContent>
          </div>
        </Tabs>
      </aside>
    </div>
  );
}

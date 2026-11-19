"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { PanelHeader } from "@/components/playground/panel-header";
import { PrimeSelector } from "@/components/algorithms/rsa/prime-selector";
import { KeyGenerationSteps } from "@/components/algorithms/rsa/key-generation";
import { KeyCards } from "@/components/algorithms/rsa/key-cards";
import { CharPipeline } from "@/components/algorithms/rsa/char-pipeline";
import { AITutorPanel } from "@/components/ai/ai-tutor-panel";
import { useAITutor } from "@/components/ai/use-ai-tutor";
import { PlaybackBar } from "@/components/playback/playback-bar";
import { usePlayback } from "@/hooks/use-playback";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { generateRSAKeys, rsaEncryptText, RSA_PRESETS, type RSAKeyPair, type RSACharBlock } from "@/lib/crypto/rsa";
import { cn } from "@/lib/utils";

const STAGES = [
  { id: "primes", label: "1. Choose primes" },
  { id: "keygen", label: "2. Generate keys" },
  { id: "keys", label: "3. Public / private" },
  { id: "encrypt", label: "4. Encrypt" },
  { id: "decrypt", label: "5. Decrypt" },
] as const;

function stageDetails(
  frame: number,
  keys: RSAKeyPair,
  message: string,
  blocks: RSACharBlock[]
): string {
  const stage = STAGES[frame].id;
  return stage === "primes"
    ? `Chose two prime numbers p=${keys.p} and q=${keys.q} as the seed for key generation.`
    : stage === "keygen"
      ? `Computed n=p×q=${keys.n}, φ(n)=(p−1)(q−1)=${keys.phi}, public exponent e=${keys.e}, and private exponent d=${keys.d} via the extended Euclidean algorithm.`
      : stage === "keys"
        ? `Public key is (e=${keys.e}, n=${keys.n}); private key is (d=${keys.d}, n=${keys.n}).`
        : stage === "encrypt"
          ? `Encrypting "${message}" character by character: each ASCII code m becomes c = m^${keys.e} mod ${keys.n}. Ciphertext blocks: ${blocks.map((b) => b.cipher).join(", ")}.`
          : `Decrypting the ciphertext back: each c becomes m = c^${keys.d} mod ${keys.n}, recovering the original characters.`;
}

export default function RSAPage() {
  const [preset, setPreset] = useState(RSA_PRESETS[0]);
  const [message, setMessage] = useState("HI");
  const [rightTab, setRightTab] = useState("controls");
  const tutor = useAITutor();

  const keys = useMemo(() => generateRSAKeys(preset.p, preset.q), [preset]);
  const blocks = useMemo(() => rsaEncryptText(message, keys), [message, keys]);
  const oversized = blocks.filter((b) => b.code >= keys.n);

  const player = usePlayback({
    totalFrames: STAGES.length,
    frameDurationMs: 2500,
  });

  const stage = STAGES[player.frame].id;

  const explainCurrentStep = () => {
    setRightTab("ai-tutor");
    tutor.explainPause({
      algorithm: "RSA",
      stage: STAGES[player.frame].label,
      details: stageDetails(player.frame, keys, message, blocks),
    });
  };

  return (
    <div className="flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      <div className="flex flex-1 flex-col overflow-y-auto">
        <PanelHeader
          title="RSA"
          subtitle="Two keys, one mathematical trapdoor: easy to compute forward, hard to reverse without the private key."
        />

        <div className="flex flex-1 flex-col gap-6 p-6">
          <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-border bg-background-elevated p-1.5">
            {STAGES.map((s, i) => (
              <button
                key={s.id}
                onClick={() => player.goTo(i)}
                className={cn(
                  "relative flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium transition-colors",
                  stage === s.id ? "text-foreground" : "text-muted hover:text-foreground"
                )}
              >
                {stage === s.id && (
                  <motion.div
                    layoutId="rsa-stage-active"
                    className="absolute inset-0 rounded-lg bg-card"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{s.label}</span>
              </button>
            ))}
          </div>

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
              totalFrames={STAGES.length}
              disableNext={player.isAtEnd}
              disablePrev={player.isAtStart}
            />
            <Button size="sm" variant="ghost" onClick={explainCurrentStep}>
              <Sparkles size={13} /> Explain this
            </Button>
          </div>

          <motion.div
            key={stage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="rounded-xl border border-border bg-background-elevated p-5"
          >
            {stage === "primes" && (
              <>
                <h3 className="mb-1 font-display text-sm font-semibold">Pick two prime numbers</h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  Real RSA uses primes hundreds of digits long. These are small
                  enough to compute by hand, purely for visualization.
                </p>
                <PrimeSelector p={keys.p} q={keys.q} />
              </>
            )}

            {stage === "keygen" && (
              <>
                <h3 className="mb-1 font-display text-sm font-semibold">Generate the keypair</h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  Everything below is derived purely from p and q.
                </p>
                <KeyGenerationSteps keys={keys} />
              </>
            )}

            {stage === "keys" && (
              <>
                <h3 className="mb-1 font-display text-sm font-semibold">Public and private keys</h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  The public key can be published anywhere. The private key
                  never leaves your machine.
                </p>
                <KeyCards keys={keys} />
              </>
            )}

            {stage === "encrypt" && (
              <>
                <h3 className="mb-1 font-display text-sm font-semibold">Encrypting with the public key</h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  Each character becomes a number, then c = m^e mod n.
                </p>
                {oversized.length > 0 && (
                  <div className="mb-3 rounded-lg border border-red-500/30 bg-red-500/5 p-2 text-xs text-red-400">
                    Some characters have a code ≥ n and won&apos;t encrypt
                    correctly with this preset — try a shorter message or a
                    larger preset.
                  </div>
                )}
                <CharPipeline blocks={blocks} mode="encrypt" />
              </>
            )}

            {stage === "decrypt" && (
              <>
                <h3 className="mb-1 font-display text-sm font-semibold">Decrypting with the private key</h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  Each ciphertext number becomes m = c^d mod n, recovering the
                  original character.
                </p>
                {oversized.length > 0 && (
                  <div className="mb-3 rounded-lg border border-red-500/30 bg-red-500/5 p-2 text-xs text-red-400">
                    Some characters had a code ≥ n, so they didn&apos;t
                    round-trip correctly — the recovered text below won&apos;t
                    match the original for those characters. Try a shorter
                    message or a larger preset.
                  </div>
                )}
                <CharPipeline blocks={blocks} mode="decrypt" />
              </>
            )}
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
                <label className="mb-2 block text-xs font-medium text-muted">Message</label>
                <Textarea
                  value={message}
                  onChange={(e) =>
                    setMessage(e.target.value.replace(/[^\x20-\x7e]/g, "").slice(0, 16))
                  }
                  rows={2}
                  placeholder="Short message..."
                />
                <div className="mt-1 text-right text-[11px] text-muted-foreground">
                  {message.length}/16
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-muted">Primes</label>
                <div className="flex flex-col gap-2">
                  {RSA_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => setPreset(p)}
                      className={cn(
                        "rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors",
                        preset.label === p.label
                          ? "border-accent-blue bg-accent-blue/10 text-accent-blue"
                          : "border-border bg-card text-muted hover:text-foreground"
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-border bg-card p-4">
                <div className="mb-1 text-xs font-medium text-muted">Ciphertext blocks</div>
                <div className="break-all font-mono text-xs text-accent-purple">
                  {blocks.map((b) => b.cipher).join(", ") || "—"}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="explain" className="flex flex-col gap-4 text-sm leading-relaxed text-muted">
              <p>
                RSA relies on a one-way trapdoor: multiplying two large primes
                together is fast, but factoring the product back into its
                primes is (as far as anyone knows) extremely slow for large
                enough numbers.
              </p>
              <p>
                The public key (e, n) lets anyone encrypt a message to you.
                Only the private key (d, n) — derived from the original
                primes — can reverse it. Without knowing p and q, computing d
                from e and n requires factoring n, which is the hard part.
              </p>
              <div className="rounded-lg border border-accent-blue/30 bg-accent-blue/5 p-3 text-xs text-foreground/80">
                Real RSA keys use primes with hundreds of digits (2048+ bit
                keys). The primes here are small enough to factor instantly —
                fine for learning the mechanics, useless for real security.
              </div>
              <div>
                <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Security notes
                </h4>
                <p>
                  Textbook RSA (exactly what&apos;s shown here) is
                  deterministic and vulnerable to several practical attacks.
                  Real implementations add randomized padding (OAEP) before
                  encrypting.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="ai-tutor" className="h-full">
              <AITutorPanel
                tutor={tutor}
                context={{
                  algorithm: "RSA",
                  stage: STAGES[player.frame].label,
                  details: `p=${keys.p}, q=${keys.q}, n=${keys.n}, φ(n)=${keys.phi}, e=${keys.e}, d=${keys.d}. Message: "${message}".`,
                }}
                suggestions={["Why is factoring n hard?", "What is the private key actually protecting?"]}
              />
            </TabsContent>
          </div>
        </Tabs>
      </aside>
    </div>
  );
}

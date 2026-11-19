"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Shuffle, Sparkles } from "lucide-react";
import { PanelHeader } from "@/components/playground/panel-header";
import { NetworkDiagram, type DHStage } from "@/components/algorithms/diffie-hellman/network-diagram";
import { MathPanel } from "@/components/algorithms/diffie-hellman/math-panel";
import { AITutorPanel } from "@/components/ai/ai-tutor-panel";
import { useAITutor } from "@/components/ai/use-ai-tutor";
import { PlaybackBar } from "@/components/playback/playback-bar";
import { usePlayback } from "@/hooks/use-playback";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { computeDH, DH_PRESETS, randomPrivateKey, type DHResult } from "@/lib/crypto/diffie-hellman";
import { cn } from "@/lib/utils";

const STAGES: { id: DHStage; label: string }[] = [
  { id: "params", label: "1. Agree on p, g" },
  { id: "keys", label: "2. Pick private keys" },
  { id: "exchange", label: "3. Exchange public keys" },
  { id: "secret", label: "4. Derive shared secret" },
];

function stageDetails(stageIndex: number, result: DHResult): string {
  const stage = STAGES[stageIndex].id;
  return stage === "params"
    ? `Alice and Bob just publicly agreed on modulus p=${result.p} and generator g=${result.g}.`
    : stage === "keys"
      ? `Alice picked private key a=${result.privateA}, Bob picked private key b=${result.privateB}. These never get sent anywhere.`
      : stage === "exchange"
        ? `Alice sent A=g^a mod p=${result.publicA} to Bob; Bob sent B=g^b mod p=${result.publicB} to Alice, both over the public/insecure channel.`
        : `Alice computed B^a mod p=${result.sharedA}; Bob computed A^b mod p=${result.sharedB}. Both landed on the same shared secret without ever transmitting their private keys.`;
}

export default function DiffieHellmanPage() {
  const [preset, setPreset] = useState(DH_PRESETS[0]);
  // Deterministic placeholders on first render (server and client must
  // match); real random private keys are assigned client-side on mount.
  const [privateA, setPrivateA] = useState(6);
  const [privateB, setPrivateB] = useState(15);
  const [rightTab, setRightTab] = useState("controls");
  const tutor = useAITutor();

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- intentional client-only randomization to avoid SSR/client mismatch */
    setPrivateA(randomPrivateKey(DH_PRESETS[0].p));
    setPrivateB(randomPrivateKey(DH_PRESETS[0].p));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const result = computeDH(preset.p, preset.g, privateA, privateB);

  const player = usePlayback({
    totalFrames: STAGES.length,
    frameDurationMs: 2200,
  });

  const stage = STAGES[player.frame].id;

  const randomize = () => {
    setPrivateA(randomPrivateKey(preset.p));
    setPrivateB(randomPrivateKey(preset.p));
    player.replay();
  };

  const explainCurrentStep = () => {
    setRightTab("ai-tutor");
    tutor.explainPause({
      algorithm: "Diffie-Hellman key exchange",
      stage: STAGES[player.frame].label,
      details: stageDetails(player.frame, result),
    });
  };

  return (
    <div className="flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      <div className="flex flex-1 flex-col overflow-y-auto">
        <PanelHeader
          title="Diffie-Hellman Key Exchange"
          subtitle="Two parties agree on a shared secret over a public channel, without ever sending the secret itself."
        />

        <div className="flex flex-1 flex-col gap-6 p-6">
          <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-border bg-background-elevated p-1.5">
            {STAGES.map((s, i) => (
              <button
                key={s.id}
                onClick={() => player.goTo(i)}
                className={cn(
                  "relative flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium transition-colors",
                  player.frame === i ? "text-foreground" : "text-muted hover:text-foreground"
                )}
              >
                {player.frame === i && (
                  <motion.div
                    layoutId="dh-stage-active"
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
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            key={stage}
            className="rounded-xl border border-border bg-background-elevated"
          >
            <NetworkDiagram result={result} stage={stage} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-xl border border-border bg-background-elevated p-5"
          >
            <h3 className="mb-3 font-display text-sm font-semibold">The math, step by step</h3>
            <MathPanel result={result} stage={stage} />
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
                <label className="mb-2 block text-xs font-medium text-muted">Parameters</label>
                <div className="flex flex-col gap-2">
                  {DH_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => {
                        setPreset(p);
                        setPrivateA(randomPrivateKey(p.p));
                        setPrivateB(randomPrivateKey(p.p));
                        player.replay();
                      }}
                      className={cn(
                        "rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors",
                        preset.label === p.label
                          ? "border-accent-green bg-accent-green/10 text-accent-green"
                          : "border-border bg-card text-muted hover:text-foreground"
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <Button size="sm" variant="outline" onClick={randomize}>
                <Shuffle size={13} /> Randomize private keys
              </Button>

              <div className="rounded-lg border border-border bg-card p-4">
                <div className="mb-1 text-xs font-medium text-muted">Shared secret</div>
                <div className="font-mono text-lg text-accent-green">{result.match ? result.sharedA : "mismatch"}</div>
              </div>
            </TabsContent>

            <TabsContent value="explain" className="flex flex-col gap-4 text-sm leading-relaxed text-muted">
              <p>
                Alice and Bob want a shared secret, but can only talk over a
                channel anyone can listen to. They publicly agree on a prime{" "}
                <span className="text-foreground">p</span> and a generator{" "}
                <span className="text-foreground">g</span>, then each pick a
                private number that never leaves their side.
              </p>
              <p>
                Each computes a public key (<span className="text-foreground">g^private mod p</span>)
                and sends it over. Raising the other person&apos;s public key to
                your own private exponent lands both sides on the exact same
                number — without either private key ever crossing the wire.
              </p>
              <div className="rounded-lg border border-accent-green/30 bg-accent-green/5 p-3 text-xs text-foreground/80">
                This works because modular exponentiation is easy to compute
                forward but hard to reverse (the discrete logarithm problem)
                — an eavesdropper sees p, g, A, and B, but can&apos;t
                efficiently recover a or b.
              </div>
              <div>
                <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Security notes
                </h4>
                <p>
                  Real Diffie-Hellman uses primes hundreds of digits long —
                  these demo values are small enough to compute by hand,
                  which also makes them small enough to brute-force. Plain DH
                  is also vulnerable to man-in-the-middle attacks unless the
                  public keys are authenticated (e.g. with certificates).
                </p>
              </div>
            </TabsContent>

            <TabsContent value="ai-tutor" className="h-full">
              <AITutorPanel
                tutor={tutor}
                context={{
                  algorithm: "Diffie-Hellman key exchange",
                  stage: STAGES[player.frame].label,
                  details: `p=${result.p}, g=${result.g}, a=${result.privateA}, b=${result.privateB}, A=${result.publicA}, B=${result.publicB}, shared=${result.match ? result.sharedA : "mismatch"}.`,
                }}
                suggestions={["Why can't an eavesdropper compute the secret?", "What is a man-in-the-middle attack here?"]}
              />
            </TabsContent>
          </div>
        </Tabs>
      </aside>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { PanelHeader } from "@/components/playground/panel-header";
import { SignPanel } from "@/components/algorithms/digital-signature/sign-panel";
import { TransferDiagram } from "@/components/algorithms/digital-signature/transfer-diagram";
import { VerifyPanel } from "@/components/algorithms/digital-signature/verify-panel";
import { AITutorPanel } from "@/components/ai/ai-tutor-panel";
import { useAITutor } from "@/components/ai/use-ai-tutor";
import { PlaybackBar } from "@/components/playback/playback-bar";
import { usePlayback } from "@/hooks/use-playback";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { generateRSAKeys, RSA_PRESETS } from "@/lib/crypto/rsa";
import { signMessage, verifySignature } from "@/lib/crypto/digital-signature";
import { cn } from "@/lib/utils";

const STAGES = [
  { id: "sign", label: "1. Sign" },
  { id: "transfer", label: "2. Send" },
  { id: "verify", label: "3. Verify" },
] as const;

export default function DigitalSignaturePage() {
  const [preset, setPreset] = useState(RSA_PRESETS[0]);
  const [message, setMessage] = useState("Pay Bob 10 coins");
  const [tampered, setTampered] = useState(false);
  const [rightTab, setRightTab] = useState("controls");
  const tutor = useAITutor();

  const keys = useMemo(() => generateRSAKeys(preset.p, preset.q), [preset]);
  const signResult = useMemo(() => signMessage(message, keys), [message, keys]);
  const receivedMessage = tampered ? message + "!" : message;
  const verifyResult = useMemo(
    () => verifySignature(receivedMessage, signResult.signature, keys),
    [receivedMessage, signResult.signature, keys]
  );

  const player = usePlayback({
    totalFrames: STAGES.length,
    frameDurationMs: 2200,
  });

  const stage = STAGES[player.frame].id;

  function stageDetails(frame: number): string {
    const s = STAGES[frame].id;
    if (s === "sign") {
      return `Alice hashes "${message}" with SHA-256, reduces it to ${signResult.hashNum} (mod n=${keys.n}), then signs by raising it to her private exponent d=${keys.d}: signature = ${signResult.signature}.`;
    }
    if (s === "transfer") {
      return `The message and signature travel together over the public channel${tampered ? ", but the message was tampered with in transit" : ""}. Anyone can see them — the signature only proves who signed it, it doesn't hide the message.`;
    }
    return `Bob recomputes the hash of the message he received (${verifyResult.recomputedHashNum}) and separately decrypts the signature with Alice's public exponent e=${keys.e} (${verifyResult.recoveredFromSignature}). ${verifyResult.valid ? "They match, so the signature is valid." : "They don't match, so the signature is invalid — the message was altered or the signature is wrong."}`;
  }

  const explainCurrentStep = () => {
    setRightTab("ai-tutor");
    tutor.explainPause({ algorithm: "Digital Signatures", stage: STAGES[player.frame].label, details: stageDetails(player.frame) });
  };

  return (
    <div className="flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      <div className="flex flex-1 flex-col overflow-y-auto">
        <PanelHeader
          title="Digital Signatures"
          subtitle="RSA in reverse: sign with your private key, let anyone verify with your public key."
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
                    layoutId="sig-stage-active"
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
            <button onClick={explainCurrentStep} className="flex items-center gap-1 text-xs text-accent-purple">
              <Sparkles size={13} /> Explain this
            </button>
          </div>

          <motion.div
            key={stage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-background-elevated p-5"
          >
            {stage === "sign" && (
              <>
                <h3 className="mb-1 font-display text-sm font-semibold">Alice signs the message</h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  Signing is RSA encryption run backwards: the hash gets
                  raised to the <span className="text-foreground">private</span> exponent instead of the public one.
                </p>
                <SignPanel result={signResult} keys={keys} />
              </>
            )}

            {stage === "transfer" && (
              <>
                <h3 className="mb-1 font-display text-sm font-semibold">Message + signature travel together</h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  Both are sent over the same, entirely public channel — the
                  signature doesn&apos;t need to be secret to do its job.
                </p>
                <TransferDiagram message={receivedMessage} signature={signResult.signature} tampered={tampered} />
              </>
            )}

            {stage === "verify" && (
              <>
                <h3 className="mb-1 font-display text-sm font-semibold">Bob verifies with Alice&apos;s public key</h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  If the recomputed hash matches what comes out of the
                  signature, the message is authentic and untampered.
                </p>
                <VerifyPanel result={verifyResult} keys={keys} />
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
                  onChange={(e) => setMessage(e.target.value.slice(0, 40))}
                  rows={2}
                  placeholder="Message to sign..."
                />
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
                          ? "border-accent-purple bg-accent-purple/10 text-accent-purple"
                          : "border-border bg-card text-muted hover:text-foreground"
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5">
                <span className="text-xs font-medium text-muted">Tamper with message in transit</span>
                <button
                  onClick={() => setTampered((t) => !t)}
                  role="switch"
                  aria-checked={tampered}
                  aria-label="Tamper with message in transit"
                  className={`relative h-5 w-9 rounded-full transition-colors ${
                    tampered ? "bg-red-500" : "bg-border-hover"
                  }`}
                >
                  <motion.span
                    className="absolute top-0.5 h-4 w-4 rounded-full bg-white"
                    animate={{ left: tampered ? 18 : 2 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                </button>
              </label>

              <div className="rounded-lg border border-border bg-card p-4">
                <div className="mb-1 text-xs font-medium text-muted">Signature</div>
                <div className="font-mono text-sm text-accent-purple">{signResult.signature}</div>
              </div>
            </TabsContent>

            <TabsContent value="explain" className="flex flex-col gap-4 text-sm leading-relaxed text-muted">
              <p>
                A digital signature proves two things at once:{" "}
                <span className="text-foreground">authenticity</span> (this
                really came from the private key holder) and{" "}
                <span className="text-foreground">integrity</span> (the
                message wasn&apos;t changed after signing).
              </p>
              <p>
                It works by running RSA in reverse: encryption normally uses
                the public key so only the private key holder can decrypt.
                Signing uses the private key so only the public key can
                &quot;undo&quot; it — proving the signer had the private key,
                without revealing it.
              </p>
              <div className="rounded-lg border border-accent-purple/30 bg-accent-purple/5 p-3 text-xs text-foreground/80">
                Toggle &quot;tamper with message&quot; in Controls to see
                verification fail — changing even one character changes the
                hash completely, so the recomputed hash stops matching what
                the signature decrypts to.
              </div>
              <div>
                <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Security notes
                </h4>
                <p>
                  Real signature schemes (RSA-PSS, ECDSA) use proper padding
                  and much larger keys. This demo reduces the hash to fit our
                  small n purely for visualization — real n is large enough
                  to hold a full hash with padding.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="ai-tutor" className="h-full">
              <AITutorPanel
                tutor={tutor}
                context={{
                  algorithm: "Digital Signatures",
                  stage: STAGES[player.frame].label,
                  details: `Message: "${message}", signature: ${signResult.signature}, tampered: ${tampered}, verification: ${verifyResult.valid ? "valid" : "invalid"}.`,
                }}
                suggestions={["Why sign the hash instead of the whole message?", "What happens if Eve gets the public key?"]}
              />
            </TabsContent>
          </div>
        </Tabs>
      </aside>
    </div>
  );
}

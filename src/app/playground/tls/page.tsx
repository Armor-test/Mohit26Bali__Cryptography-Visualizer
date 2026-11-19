"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Sparkles } from "lucide-react";
import { PanelHeader } from "@/components/playground/panel-header";
import { HandshakeDiagram, type TLSStage } from "@/components/algorithms/tls/handshake-diagram";
import { CertificateCard } from "@/components/algorithms/tls/certificate-card";
import { SessionKeyPanel } from "@/components/algorithms/tls/session-key-panel";
import { AppDataPanel } from "@/components/algorithms/tls/app-data-panel";
import { AITutorPanel } from "@/components/ai/ai-tutor-panel";
import { useAITutor } from "@/components/ai/use-ai-tutor";
import { PlaybackBar } from "@/components/playback/playback-bar";
import { usePlayback } from "@/hooks/use-playback";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { runHandshake, encryptAppData, type TLSHandshake } from "@/lib/crypto/tls";
import { truncateUtf8 } from "@/lib/crypto/aes";
import { cn } from "@/lib/utils";

const STAGES: { id: TLSStage; label: string }[] = [
  { id: "client-hello", label: "1. Client Hello" },
  { id: "server-hello", label: "2. Server Hello" },
  { id: "verify", label: "3. Verify Certificate" },
  { id: "derive", label: "4. Derive Session Key" },
  { id: "app-data", label: "5. Encrypted Data" },
];

// A deterministic placeholder used only for the very first server render —
// real randomness (DH keys, nonces) is generated client-side on mount, same
// pattern as every other module with random state.
const PLACEHOLDER: TLSHandshake = {
  dhParams: { p: 97, g: 5 },
  clientPrivate: 2,
  serverPrivate: 2,
  clientPublic: 25,
  serverPublic: 25,
  clientNonce: "00000000",
  serverNonce: "00000000",
  ca: { e: 17, n: 3233 },
  certificate: {
    subject: "cryptolab.example",
    issuer: "CryptoLab Root CA",
    serverDHPublic: 25,
    signResult: { message: "", hash: "", hashNum: 0, signature: 0 },
  },
  certValid: true,
  certRecomputedHashNum: 0,
  certRecoveredFromSignature: 0,
  sharedSecretClient: 0,
  sharedSecretServer: 0,
  sessionKeyHex: "00000000000000000000000000000000".slice(0, 32),
};

export default function TLSPage() {
  const [handshake, setHandshake] = useState<TLSHandshake>(PLACEHOLDER);
  const [tampered, setTampered] = useState(false);
  const [message, setMessage] = useState("GET / HTTP/1.1");
  const [rightTab, setRightTab] = useState("controls");
  const tutor = useAITutor();

  const regenerate = () => {
    setHandshake(runHandshake(tampered));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional client-only randomization to avoid SSR/client mismatch
    setHandshake(runHandshake(tampered));
  }, [tampered]);

  const player = usePlayback({ totalFrames: STAGES.length, frameDurationMs: 2400 });
  const stage = STAGES[player.frame].id;
  const appData = useMemo(() => encryptAppData(message, handshake.sessionKeyHex), [message, handshake.sessionKeyHex]);

  const explainCurrentStage = () => {
    setRightTab("ai-tutor");
    const details =
      stage === "client-hello"
        ? `Client generates an ephemeral DH private key (${handshake.clientPrivate}), computes its public value A=${handshake.clientPublic}, and sends A plus a random nonce (${handshake.clientNonce}) to the server.`
        : stage === "server-hello"
          ? `Server generates its own ephemeral DH keypair, sends back its public value B=${handshake.serverPublic}, a nonce (${handshake.serverNonce}), and a certificate binding "cryptolab.example" to this specific B, signed by the CA.`
          : stage === "verify"
            ? `Client checks the certificate's signature against the CA's known public key. Valid: ${handshake.certValid}. Expected hash ${handshake.certRecomputedHashNum}, recovered from signature ${handshake.certRecoveredFromSignature}.`
            : stage === "derive"
              ? `Both sides independently compute the same DH shared secret (client: ${handshake.sharedSecretClient}, server: ${handshake.sharedSecretServer}) and derive a session key by hashing it together with both nonces: ${handshake.sessionKeyHex}.`
              : `The session key is used as a real AES-128 key to encrypt "${message}" into ${appData.cipherHex}, which the server decrypts back to "${appData.decryptedText}".`;
    tutor.explainPause({ algorithm: "TLS handshake", stage: STAGES[player.frame].label, details });
  };

  return (
    <div className="flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      <div className="flex flex-1 flex-col overflow-y-auto">
        <PanelHeader
          title="TLS Handshake"
          subtitle="What actually happens between 'you type a URL' and the padlock icon appearing — built from the DH, RSA, hashing, and AES modules you've already seen."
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
                    layoutId="tls-stage-active"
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
            <button onClick={explainCurrentStage} className="flex items-center gap-1 text-xs text-accent-purple">
              <Sparkles size={13} /> Explain this
            </button>
          </div>

          <motion.div
            key={stage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-border bg-background-elevated p-5"
          >
            {(stage === "client-hello" || stage === "server-hello" || stage === "app-data") && (
              <HandshakeDiagram stage={stage} locked={stage === "app-data"} />
            )}

            {stage === "verify" && (
              <>
                <h3 className="mb-1 font-display text-sm font-semibold">Verifying the server&apos;s certificate</h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  The client checks the CA&apos;s signature using the CA&apos;s public
                  key — the same signature verification math as the Digital
                  Signatures module.
                </p>
                <CertificateCard handshake={handshake} />
              </>
            )}

            {stage === "derive" && (
              <>
                <h3 className="mb-1 font-display text-sm font-semibold">Deriving the shared session key</h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  Same Diffie-Hellman math as the DH module — both sides
                  land on the same number without ever transmitting it.
                </p>
                <SessionKeyPanel handshake={handshake} />
              </>
            )}

            {stage === "app-data" && (
              <div className="mt-6">
                <h3 className="mb-1 font-display text-sm font-semibold">Encrypting real application data</h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  The session key becomes an AES-128 key — same engine as
                  the AES module — encrypting everything from here on.
                </p>
                <AppDataPanel data={appData} />
              </div>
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
                <label className="mb-2 block text-xs font-medium text-muted">Application message</label>
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(truncateUtf8(e.target.value, 16))}
                  rows={2}
                  placeholder="First 16 bytes are encrypted..."
                />
              </div>

              <Button size="sm" variant="outline" onClick={regenerate}>
                <RotateCcw size={13} /> New handshake
              </Button>

              <label className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5">
                <span className="text-xs font-medium text-muted">Attacker swaps the certificate</span>
                <button
                  onClick={() => setTampered((t) => !t)}
                  role="switch"
                  aria-checked={tampered}
                  aria-label="Attacker swaps the certificate"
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
                <div className="mb-1 text-xs font-medium text-muted">Session key</div>
                <div className="break-all font-mono text-xs text-accent-cyan">{handshake.sessionKeyHex}</div>
              </div>
            </TabsContent>

            <TabsContent value="explain" className="flex flex-col gap-4 text-sm leading-relaxed text-muted">
              <p>
                TLS solves a problem none of its ingredients solve alone:
                Diffie-Hellman agrees on a secret but can&apos;t prove who
                you&apos;re talking to; RSA signatures prove identity but
                don&apos;t by themselves produce a fast symmetric key; AES
                encrypts data fast but needs a key from somewhere. TLS
                chains all three together.
              </p>
              <p>
                Using a fresh, ephemeral DH keypair for every connection
                (rather than encrypting directly with the server&apos;s
                long-term RSA key) gives{" "}
                <span className="text-foreground">forward secrecy</span>:
                even if the server&apos;s private key leaks later, past
                sessions — which used different, now-discarded DH keys —
                can&apos;t be decrypted retroactively.
              </p>
              <div className="rounded-lg border border-accent-purple/30 bg-accent-purple/5 p-3 text-xs text-foreground/80">
                Toggle &quot;attacker swaps the certificate&quot; in Controls
                to see what happens when someone tries to impersonate the
                server without the CA&apos;s private key — the signature
                check on the Verify stage fails immediately.
              </div>
              <div>
                <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Security notes
                </h4>
                <p>
                  This mirrors TLS 1.3&apos;s structure (ephemeral DH +
                  certificate authentication + derived symmetric keys) at
                  massively reduced scale. Real TLS uses elliptic-curve DH,
                  2048+ bit RSA or ECDSA certificates, HKDF instead of a
                  single hash, and AES-GCM (not plain single-block AES) —
                  simplified here purely so the numbers stay small enough to
                  read.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="ai-tutor" className="h-full">
              <AITutorPanel
                tutor={tutor}
                context={{
                  algorithm: "TLS handshake",
                  stage: STAGES[player.frame].label,
                  details: `Cert valid: ${handshake.certValid}. Shared secret: ${handshake.sharedSecretClient}. Session key: ${handshake.sessionKeyHex}. App message: "${message}" -> ${appData.cipherHex}.`,
                }}
                suggestions={["Why use ephemeral DH instead of just encrypting with RSA?", "What is forward secrecy?"]}
              />
            </TabsContent>
          </div>
        </Tabs>
      </aside>
    </div>
  );
}

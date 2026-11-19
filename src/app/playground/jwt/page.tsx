"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Wand2 } from "lucide-react";
import { PanelHeader } from "@/components/playground/panel-header";
import { TokenSegments } from "@/components/algorithms/jwt/token-segments";
import { JsonBlock } from "@/components/algorithms/jwt/json-block";
import { VerifyBox } from "@/components/algorithms/jwt/verify-box";
import { AITutorPanel } from "@/components/ai/ai-tutor-panel";
import { useAITutor } from "@/components/ai/use-ai-tutor";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  decodeJWT,
  verifyHS256,
  buildExampleJWT,
  EXAMPLE_JWT_SECRET,
  JWTDecodeError,
  type DecodedJWT,
} from "@/lib/crypto/jwt";

export default function JWTPage() {
  const [token, setToken] = useState("");
  const [secret, setSecret] = useState("");
  const [decoded, setDecoded] = useState<DecodedJWT | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [verifyStatus, setVerifyStatus] = useState<"idle" | "checking" | "valid" | "invalid">("idle");
  const [rightTab, setRightTab] = useState("controls");
  const tutor = useAITutor();

  useEffect(() => {
    buildExampleJWT().then((example) => {
      setToken(example);
      setSecret(EXAMPLE_JWT_SECRET);
    });
  }, []);

  useEffect(() => {
    // Decoding is a synchronous pure function of the pasted token, so this
    // effect just derives decoded/error state from it whenever it changes.
    /* eslint-disable react-hooks/set-state-in-effect */
    if (!token.trim()) {
      setDecoded(null);
      setError(null);
      return;
    }
    try {
      setDecoded(decodeJWT(token));
      setError(null);
    } catch (err) {
      setDecoded(null);
      setError(err instanceof JWTDecodeError ? err.message : "Could not decode this token");
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [token]);

  useEffect(() => {
    if (!decoded || !secret) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVerifyStatus("idle");
      return;
    }
    let cancelled = false;
    setVerifyStatus("checking");
    verifyHS256(token, secret)
      .then((valid) => {
        if (cancelled) return;
        setVerifyStatus(valid ? "valid" : "invalid");
      })
      .catch(() => {
        if (!cancelled) setVerifyStatus("invalid");
      });
    return () => {
      cancelled = true;
    };
  }, [decoded, secret, token]);

  const loadExample = () => {
    buildExampleJWT().then((example) => {
      setToken(example);
      setSecret(EXAMPLE_JWT_SECRET);
    });
  };

  const explainToken = () => {
    setRightTab("ai-tutor");
    tutor.explainPause({
      algorithm: "JWT",
      stage: "decoded token",
      details: decoded
        ? `Header: ${JSON.stringify(decoded.header)}. Payload: ${JSON.stringify(decoded.payload)}. Verification status: ${verifyStatus}.`
        : `Token failed to decode: ${error}`,
    });
  };

  return (
    <div className="flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      <div className="flex flex-1 flex-col overflow-y-auto">
        <PanelHeader
          title="JWT Visualizer"
          subtitle="Paste any JSON Web Token to decode its header and payload, and verify its signature."
        />

        <div className="flex flex-1 flex-col gap-6 p-6">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-medium text-muted">Token</label>
              <Button size="sm" variant="ghost" onClick={loadExample}>
                <Wand2 size={12} /> Load example
              </Button>
            </div>
            <textarea
              value={token}
              onChange={(e) => setToken(e.target.value)}
              rows={4}
              placeholder="Paste a JWT here (header.payload.signature)..."
              className="w-full resize-none rounded-lg border border-border bg-background-elevated px-3 py-2.5 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:border-accent-blue/60 focus:outline-none focus:ring-2 focus:ring-accent-blue/20"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-3 text-xs text-red-400">{error}</div>
          )}

          {decoded && (
            <>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <TokenSegments
                  headerB64={decoded.headerB64}
                  payloadB64={decoded.payloadB64}
                  signatureB64={decoded.signatureB64}
                />
              </motion.div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                  <JsonBlock title="HEADER: ALGORITHM & TOKEN TYPE" color="var(--accent-cyan)" data={decoded.header} />
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                  <JsonBlock title="PAYLOAD: DATA" color="var(--accent-purple)" data={decoded.payload} />
                </motion.div>
              </div>

              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <VerifyBox secret={secret} onSecretChange={setSecret} status={verifyStatus} />
              </motion.div>
            </>
          )}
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
              <p className="text-xs text-muted-foreground">
                Paste any real JWT on the left. Header and payload decode
                instantly — they&apos;re just base64url-encoded JSON, not
                encrypted. Enter the signing secret below to verify HS256
                tokens.
              </p>
              <Button size="sm" variant="outline" onClick={explainToken}>
                <Sparkles size={13} /> Explain this token
              </Button>
            </TabsContent>

            <TabsContent value="explain" className="flex flex-col gap-4 text-sm leading-relaxed text-muted">
              <p>
                A JWT has three parts separated by dots: a{" "}
                <span className="text-accent-cyan">header</span> (which
                algorithm was used), a{" "}
                <span className="text-accent-purple">payload</span> (the
                actual claims/data), and a{" "}
                <span className="text-accent-blue">signature</span> (proof
                the first two parts weren&apos;t tampered with).
              </p>
              <p>
                Header and payload are only base64url-encoded, not encrypted
                — anyone can decode and read them. Never put secrets in a
                JWT payload. The signature is what makes the token trustworthy:
                it&apos;s an HMAC (or RSA/ECDSA signature) over the header and
                payload, computed with a secret or private key only the
                issuer knows.
              </p>
              <div className="rounded-lg border border-accent-cyan/30 bg-accent-cyan/5 p-3 text-xs text-foreground/80">
                Try editing the payload textarea&apos;s underlying token by
                hand (change a character in the middle segment) — decoding
                still works, but verification will fail because the
                signature no longer matches.
              </div>
              <div>
                <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Security notes
                </h4>
                <p>
                  Always check the <code>alg</code> field server-side against
                  an allowlist — accepting whatever algorithm the token
                  claims (including &quot;none&quot;) is a classic JWT
                  vulnerability.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="ai-tutor" className="h-full">
              <AITutorPanel
                tutor={tutor}
                context={{
                  algorithm: "JWT",
                  stage: "overview",
                  details: decoded
                    ? `Header: ${JSON.stringify(decoded.header)}. Payload: ${JSON.stringify(decoded.payload)}. Verification: ${verifyStatus}.`
                    : "No valid token decoded yet.",
                }}
                suggestions={["Why shouldn't I put secrets in a JWT payload?", "What's the 'alg: none' vulnerability?"]}
              />
            </TabsContent>
          </div>
        </Tabs>
      </aside>
    </div>
  );
}

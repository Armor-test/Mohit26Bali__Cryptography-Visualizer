"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Lock, LockOpen, User, Wifi } from "lucide-react";
import type { DHResult } from "@/lib/crypto/diffie-hellman";
import { cn } from "@/lib/utils";

export type DHStage = "params" | "keys" | "exchange" | "secret";

function PersonCard({
  name,
  color,
  privateKey,
  publicKey,
  sharedSecret,
  stage,
  side,
}: {
  name: string;
  color: string;
  privateKey: number;
  publicKey: number;
  sharedSecret: number;
  stage: DHStage;
  side: "left" | "right";
}) {
  const showPrivate = stage !== "params";
  const showPublic = stage === "exchange" || stage === "secret";
  const showSecret = stage === "secret";

  return (
    <div className="flex w-40 flex-col items-center gap-3">
      <motion.div
        animate={{
          boxShadow: showSecret
            ? `0 0 32px -4px ${color}`
            : "0 0 0px 0px transparent",
        }}
        className="flex h-16 w-16 items-center justify-center rounded-full border-2"
        style={{ borderColor: color, color }}
      >
        <User size={26} />
      </motion.div>
      <div className="font-display text-sm font-semibold">{name}</div>

      <div className="flex w-full flex-col gap-2">
        <div className="rounded-lg border border-border bg-card px-3 py-2 text-center">
          <div className="text-[10px] text-muted-foreground">private key</div>
          <div className="font-mono text-sm">
            {showPrivate ? privateKey : <LockOpen size={12} className="mx-auto opacity-40" />}
          </div>
        </div>
        <AnimatePresence>
          {showPublic && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-lg border border-border bg-card px-3 py-2 text-center"
              style={{ borderColor: `${color}55` }}
            >
              <div className="text-[10px] text-muted-foreground">public key</div>
              <div className="font-mono text-sm" style={{ color }}>
                {publicKey}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {showSecret && (
            <motion.div
              initial={{ opacity: 0, y: side === "left" ? -8 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-lg border-2 px-3 py-2 text-center"
              style={{ borderColor: color, background: `${color}15` }}
            >
              <div className="flex items-center justify-center gap-1 text-[10px] text-muted-foreground">
                <Lock size={10} /> shared secret
              </div>
              <div className="font-mono text-sm font-bold" style={{ color }}>
                {sharedSecret}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function NetworkDiagram({ result, stage }: { result: DHResult; stage: DHStage }) {
  return (
    <div className="relative flex items-center justify-between gap-4 px-4 py-8">
      <PersonCard
        name="Alice"
        color="var(--accent-blue)"
        privateKey={result.privateA}
        publicKey={result.publicA}
        sharedSecret={result.sharedA}
        stage={stage}
        side="left"
      />

      <div className="relative flex-1">
        <div className="mb-2 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <Wifi size={12} /> public channel
        </div>
        <div className="relative h-16 rounded-lg border border-dashed border-border">
          {stage === "params" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 flex items-center justify-center gap-3 font-mono text-xs text-muted-foreground"
            >
              agree on <span className="text-foreground">p={result.p}</span>
              <span className="text-foreground">g={result.g}</span>
            </motion.div>
          )}

          {stage === "exchange" && (
            <>
              <motion.div
                key="a-to-b"
                initial={{ left: "4%", opacity: 0 }}
                animate={{ left: "88%", opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.6, ease: "easeInOut" }}
                className="absolute top-2 -translate-x-1/2 rounded-md border px-2 py-1 font-mono text-[11px]"
                style={{ borderColor: "var(--accent-blue)", color: "var(--accent-blue)", background: "var(--card)" }}
              >
                A = {result.publicA}
              </motion.div>
              <motion.div
                key="b-to-a"
                initial={{ left: "88%", opacity: 0 }}
                animate={{ left: "4%", opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.6, ease: "easeInOut", delay: 0.3 }}
                className="absolute bottom-2 -translate-x-1/2 rounded-md border px-2 py-1 font-mono text-[11px]"
                style={{ borderColor: "var(--accent-purple)", color: "var(--accent-purple)", background: "var(--card)" }}
              >
                B = {result.publicB}
              </motion.div>
            </>
          )}

          {stage === "secret" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={cn(
                "absolute inset-0 flex items-center justify-center gap-2 font-mono text-xs",
                result.match ? "text-accent-green" : "text-red-400"
              )}
            >
              <motion.div
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.6, repeat: Infinity }}
                className="h-px flex-1"
                style={{ background: result.match ? "var(--accent-green)" : "#f87171" }}
              />
              {result.match ? "secrets match" : "mismatch"}
              <motion.div
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.6, repeat: Infinity }}
                className="h-px flex-1"
                style={{ background: result.match ? "var(--accent-green)" : "#f87171" }}
              />
            </motion.div>
          )}
        </div>
      </div>

      <PersonCard
        name="Bob"
        color="var(--accent-purple)"
        privateKey={result.privateB}
        publicKey={result.publicB}
        sharedSecret={result.sharedB}
        stage={stage}
        side="right"
      />
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import type { TLSHandshake } from "@/lib/crypto/tls";
import { cn } from "@/lib/utils";

function Row({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 font-mono text-xs"
    >
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold" style={{ color }}>
        {value}
      </span>
    </motion.div>
  );
}

export function SessionKeyPanel({ handshake }: { handshake: TLSHandshake }) {
  const match = handshake.sharedSecretClient === handshake.sharedSecretServer;
  const blue = "var(--accent-blue)";
  const purple = "var(--accent-purple)";

  return (
    <div className="flex flex-col gap-2">
      <Row label={`Client computes B^a mod p`} value={handshake.sharedSecretClient} color={blue} />
      <Row label={`Server computes A^b mod p`} value={handshake.sharedSecretServer} color={purple} />

      <div
        className={cn(
          "flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium",
          match ? "border-accent-green/40 bg-accent-green/5 text-accent-green" : "border-red-500/40 bg-red-500/5 text-red-400"
        )}
      >
        {match ? <Check size={13} /> : <X size={13} />}
        {match ? "Both sides agree on the shared secret" : "Shared secrets don't match"}
      </div>

      <div className="mt-2 rounded-lg border border-border bg-background-elevated p-3">
        <div className="mb-1 text-[11px] text-muted-foreground">
          session key = SHA256(shared secret + client nonce + server nonce), first 16 bytes
        </div>
        <div className="break-all font-mono text-sm text-accent-cyan">{handshake.sessionKeyHex}</div>
      </div>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import { Lock, Unlock } from "lucide-react";
import type { RSAKeyPair } from "@/lib/crypto/rsa";

export function KeyCards({ keys }: { keys: RSAKeyPair }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-accent-blue/40 bg-accent-blue/5 p-5"
      >
        <div className="mb-3 flex items-center gap-2 text-accent-blue">
          <Unlock size={16} />
          <span className="font-display text-sm font-semibold">Public key</span>
        </div>
        <p className="mb-3 text-xs text-muted-foreground">
          Shared with anyone. Used to encrypt messages to you.
        </p>
        <div className="flex gap-3 font-mono text-sm">
          <div className="rounded-md bg-background-elevated px-3 py-1.5">e = {keys.e}</div>
          <div className="rounded-md bg-background-elevated px-3 py-1.5">n = {keys.n}</div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-xl border border-accent-purple/40 bg-accent-purple/5 p-5"
      >
        <div className="mb-3 flex items-center gap-2 text-accent-purple">
          <Lock size={16} />
          <span className="font-display text-sm font-semibold">Private key</span>
        </div>
        <p className="mb-3 text-xs text-muted-foreground">
          Kept secret. Used to decrypt messages sent to you.
        </p>
        <div className="flex gap-3 font-mono text-sm">
          <div className="rounded-md bg-background-elevated px-3 py-1.5">d = {keys.d}</div>
          <div className="rounded-md bg-background-elevated px-3 py-1.5">n = {keys.n}</div>
        </div>
      </motion.div>
    </div>
  );
}

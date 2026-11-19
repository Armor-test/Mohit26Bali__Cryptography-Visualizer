"use client";

import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import type { EncryptedAppData } from "@/lib/crypto/tls";
import { cn } from "@/lib/utils";

export function AppDataPanel({ data }: { data: EncryptedAppData }) {
  const match = data.decryptedText === data.plaintext;

  return (
    <div className="flex flex-col gap-3">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg border border-border bg-card p-3">
        <div className="mb-1 text-[11px] text-muted-foreground">plaintext HTTP request</div>
        <div className="font-mono text-sm text-foreground">{data.plaintext}</div>
      </motion.div>

      <div className="flex justify-center text-muted-foreground">↓ AES-128 encrypt with session key ↓</div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-lg border border-accent-blue/40 bg-accent-blue/5 p-3"
      >
        <div className="mb-1 text-[11px] text-muted-foreground">ciphertext (what actually travels over the network)</div>
        <div className="break-all font-mono text-sm text-accent-blue">{data.cipherHex}</div>
      </motion.div>

      <div className="flex justify-center text-muted-foreground">↓ AES-128 decrypt with the same session key ↓</div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className={cn(
          "rounded-lg border p-3",
          match ? "border-accent-green/40 bg-accent-green/5" : "border-red-500/40 bg-red-500/5"
        )}
      >
        <div className="mb-1 flex items-center gap-1.5 text-[11px]">
          {match ? <Check size={12} className="text-accent-green" /> : <X size={12} className="text-red-400" />}
          <span className="text-muted-foreground">decrypted by the server</span>
        </div>
        <div className={cn("font-mono text-sm", match ? "text-accent-green" : "text-red-400")}>
          {data.decryptedText}
        </div>
      </motion.div>
    </div>
  );
}

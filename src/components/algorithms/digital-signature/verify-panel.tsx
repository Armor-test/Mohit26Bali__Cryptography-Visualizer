"use client";

import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import type { VerifyResult } from "@/lib/crypto/digital-signature";
import type { RSAKeyPair } from "@/lib/crypto/rsa";
import { cn } from "@/lib/utils";

function Row({ label, expr, value, color }: { label: string; expr: string; value: string | number; color: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5 font-mono text-xs"
    >
      <span className="text-muted-foreground">{label}</span>
      <span>
        <span className="text-muted">{expr}</span>{" "}
        <span className="font-semibold" style={{ color }}>
          = {value}
        </span>
      </span>
    </motion.div>
  );
}

export function VerifyPanel({ result, keys }: { result: VerifyResult; keys: RSAKeyPair }) {
  const blue = "var(--accent-blue)";
  const purple = "var(--accent-purple)";

  return (
    <div className="flex flex-col gap-2">
      <div className="mb-1 rounded-lg border border-border bg-background-elevated p-3 font-mono text-xs text-muted">
        <div className="mb-1 text-[11px] text-muted-foreground">Bob independently hashes the received message</div>
        <div className="break-all">{result.recomputedHash}</div>
      </div>
      <Row label="Bob's hash, reduced" expr="hash mod n" value={result.recomputedHashNum} color={blue} />
      <Row
        label="recovered from signature"
        expr={`sig^e mod n mod`}
        value={result.recoveredFromSignature}
        color={purple}
      />

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "mt-2 flex items-center gap-2 rounded-xl border p-4",
          result.valid ? "border-accent-green/40 bg-accent-green/5" : "border-red-500/40 bg-red-500/5"
        )}
      >
        {result.valid ? (
          <>
            <Check size={18} className="text-accent-green" />
            <div>
              <div className="font-medium text-accent-green">Signature valid</div>
              <div className="text-xs text-muted-foreground">
                {result.recomputedHashNum} = {result.recoveredFromSignature} — the message really was signed by the holder of the private key ({keys.d}).
              </div>
            </div>
          </>
        ) : (
          <>
            <X size={18} className="text-red-400" />
            <div>
              <div className="font-medium text-red-400">Signature invalid</div>
              <div className="text-xs text-muted-foreground">
                {result.recomputedHashNum} ≠ {result.recoveredFromSignature} — the message was altered after signing, or the signature doesn&apos;t belong to it.
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}

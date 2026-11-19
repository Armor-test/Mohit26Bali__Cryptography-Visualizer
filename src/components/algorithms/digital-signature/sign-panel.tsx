"use client";

import { motion } from "framer-motion";
import type { SignResult } from "@/lib/crypto/digital-signature";
import type { RSAKeyPair } from "@/lib/crypto/rsa";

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

export function SignPanel({ result, keys }: { result: SignResult; keys: RSAKeyPair }) {
  const blue = "var(--accent-blue)";
  const purple = "var(--accent-purple)";

  return (
    <div className="flex flex-col gap-2">
      <div className="mb-1 rounded-lg border border-border bg-background-elevated p-3 font-mono text-xs text-muted">
        <div className="mb-1 text-[11px] text-muted-foreground">SHA-256 of message</div>
        <div className="break-all">{result.hash}</div>
      </div>
      <Row label="reduced to fit n" expr={`hash mod n`} value={result.hashNum} color={blue} />
      <Row
        label="sign with private key"
        expr={`hash^d mod n = ${result.hashNum}^${keys.d} mod ${keys.n}`}
        value={result.signature}
        color={purple}
      />
    </div>
  );
}

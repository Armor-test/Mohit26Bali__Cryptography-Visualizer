"use client";

import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import type { ECDSASignature, ECDSAVerifyResult } from "@/lib/crypto/ecc";
import { cn } from "@/lib/utils";

export function ECDSAPanel({
  hashNum,
  signature,
  verifyResult,
}: {
  hashNum: number;
  signature: ECDSASignature;
  verifyResult: ECDSAVerifyResult;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 font-mono text-xs">
        <span className="text-muted-foreground">message hash (mod 19)</span>
        <span className="text-foreground">{hashNum}</span>
      </div>
      <div className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 font-mono text-xs">
        <span className="text-muted-foreground">signature r</span>
        <span className="text-accent-blue">{signature.r}</span>
      </div>
      <div className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 font-mono text-xs">
        <span className="text-muted-foreground">signature s</span>
        <span className="text-accent-blue">{signature.s}</span>
      </div>
      <div className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 font-mono text-xs">
        <span className="text-muted-foreground">recomputed r from u1·G + u2·pub</span>
        <span className={verifyResult.valid ? "text-accent-green" : "text-red-400"}>{verifyResult.rCheck}</span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "mt-1 flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium",
          verifyResult.valid
            ? "border-accent-green/40 bg-accent-green/5 text-accent-green"
            : "border-red-500/40 bg-red-500/5 text-red-400"
        )}
      >
        {verifyResult.valid ? <Check size={13} /> : <X size={13} />}
        {verifyResult.valid ? "Signature valid" : "Signature invalid"}
      </motion.div>
    </div>
  );
}

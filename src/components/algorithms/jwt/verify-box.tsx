"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Check, X, ShieldQuestion } from "lucide-react";
import { cn } from "@/lib/utils";

export function VerifyBox({
  secret,
  onSecretChange,
  status,
}: {
  secret: string;
  onSecretChange: (v: string) => void;
  status: "idle" | "checking" | "valid" | "invalid";
}) {
  return (
    <div className="rounded-xl border border-border bg-background-elevated p-4">
      <div className="mb-2 text-xs font-semibold text-muted-foreground">Verify signature (HS256)</div>
      <div className="mb-3 flex items-center gap-2">
        <input
          value={secret}
          onChange={(e) => onSecretChange(e.target.value)}
          placeholder="Shared secret..."
          className="h-9 flex-1 rounded-lg border border-border bg-card px-3 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:border-accent-blue/60 focus:outline-none"
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={status}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            "flex items-center gap-2 rounded-lg border px-3 py-2 text-xs",
            status === "valid" && "border-accent-green/40 bg-accent-green/5 text-accent-green",
            status === "invalid" && "border-red-500/40 bg-red-500/5 text-red-400",
            (status === "idle" || status === "checking") && "border-border bg-card text-muted-foreground"
          )}
        >
          {status === "valid" && <Check size={14} />}
          {status === "invalid" && <X size={14} />}
          {(status === "idle" || status === "checking") && <ShieldQuestion size={14} />}
          {status === "valid" && "Signature verified — this token is authentic and untampered."}
          {status === "invalid" && "Signature does not match — wrong secret, or the token was altered."}
          {status === "checking" && "Verifying…"}
          {status === "idle" && "Enter the signing secret to verify."}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

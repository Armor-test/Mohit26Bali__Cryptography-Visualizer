"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DigestOutput({ digest, label }: { digest: string; label: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="rounded-xl border border-accent-green/30 bg-accent-green/5 p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label} digest</span>
        <Button
          size="sm"
          variant="ghost"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(digest);
            } catch {
              return; // clipboard access refused (permission denied, insecure page): nothing to confirm, and no crash
            }
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.span key="check" initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="flex items-center gap-1">
                <Check size={13} className="text-accent-green" /> Copied
              </motion.span>
            ) : (
              <motion.span key="copy" initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="flex items-center gap-1">
                <Copy size={13} /> Copy
              </motion.span>
            )}
          </AnimatePresence>
        </Button>
      </div>
      <div className="flex flex-wrap gap-1 break-all font-mono text-sm">
        {digest.split("").map((char, i) => (
          <motion.span
            key={`${i}-${char}-${digest}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.012, duration: 0.25 }}
            className="text-accent-green"
          >
            {char}
          </motion.span>
        ))}
      </div>
    </div>
  );
}

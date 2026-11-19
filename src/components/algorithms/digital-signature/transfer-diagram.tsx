"use client";

import { motion } from "framer-motion";
import { FileSignature, ShieldCheck, User, Wifi } from "lucide-react";

export function TransferDiagram({
  message,
  signature,
  tampered,
}: {
  message: string;
  signature: number;
  tampered: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-8">
      <div className="flex w-32 flex-col items-center gap-2">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-accent-blue text-accent-blue">
          <User size={24} />
        </div>
        <div className="font-display text-sm font-semibold">Alice</div>
        <div className="text-[10px] text-muted-foreground">signs with private key</div>
      </div>

      <div className="relative flex-1">
        <div className="mb-2 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <Wifi size={12} /> public channel
        </div>
        <div className="relative h-20 rounded-lg border border-dashed border-border">
          <motion.div
            initial={{ left: "4%", opacity: 0 }}
            animate={{ left: "80%", opacity: [0, 1, 1] }}
            transition={{ duration: 1, ease: "easeInOut" }}
            className="absolute top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-md border border-border bg-card px-3 py-2"
          >
            <div className="flex items-center gap-1 font-mono text-[11px]">
              <FileSignature size={11} className="text-accent-purple" />
              {tampered ? (
                <span className="text-red-400 line-through decoration-red-400">{message}</span>
              ) : (
                <span>{message}</span>
              )}
            </div>
            {tampered && <div className="font-mono text-[11px] text-red-400">tampered in transit!</div>}
            <div className="font-mono text-[10px] text-muted-foreground">sig = {signature}</div>
          </motion.div>
        </div>
      </div>

      <div className="flex w-32 flex-col items-center gap-2">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-accent-green text-accent-green">
          <ShieldCheck size={24} />
        </div>
        <div className="font-display text-sm font-semibold">Bob</div>
        <div className="text-[10px] text-muted-foreground">verifies with public key</div>
      </div>
    </div>
  );
}

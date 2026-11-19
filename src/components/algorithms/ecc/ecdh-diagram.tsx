"use client";

import { motion } from "framer-motion";
import { Check, User, Wifi, X } from "lucide-react";
import type { ECPoint } from "@/lib/crypto/ecc";
import { cn } from "@/lib/utils";

export function ECDHDiagram({
  alicePrivate,
  bobPrivate,
  alicePublic,
  bobPublic,
  aliceSecret,
  bobSecret,
}: {
  alicePrivate: number;
  bobPrivate: number;
  alicePublic: ECPoint;
  bobPublic: ECPoint;
  aliceSecret: ECPoint | null;
  bobSecret: ECPoint | null;
}) {
  const match = aliceSecret && bobSecret && aliceSecret.x === bobSecret.x && aliceSecret.y === bobSecret.y;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex w-36 flex-col items-center gap-2">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-accent-blue text-accent-blue">
            <User size={24} />
          </div>
          <div className="font-display text-sm font-semibold">Alice</div>
          <div className="font-mono text-[11px] text-muted-foreground">priv = {alicePrivate}</div>
          <div className="font-mono text-[11px] text-accent-blue">
            pub = ({alicePublic.x}, {alicePublic.y})
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <Wifi size={12} /> exchange public points
        </div>

        <div className="flex w-36 flex-col items-center gap-2">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-accent-purple text-accent-purple">
            <User size={24} />
          </div>
          <div className="font-display text-sm font-semibold">Bob</div>
          <div className="font-mono text-[11px] text-muted-foreground">priv = {bobPrivate}</div>
          <div className="font-mono text-[11px] text-accent-purple">
            pub = ({bobPublic.x}, {bobPublic.y})
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-3 text-center font-mono text-xs">
          <div className="mb-1 text-[10px] text-muted-foreground">Alice computes priv_a · Bob_pub</div>
          <div className="text-accent-blue">{aliceSecret ? `(${aliceSecret.x}, ${aliceSecret.y})` : "…"}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-3 text-center font-mono text-xs">
          <div className="mb-1 text-[10px] text-muted-foreground">Bob computes priv_b · Alice_pub</div>
          <div className="text-accent-purple">{bobSecret ? `(${bobSecret.x}, ${bobSecret.y})` : "…"}</div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium",
          match ? "border-accent-green/40 bg-accent-green/5 text-accent-green" : "border-red-500/40 bg-red-500/5 text-red-400"
        )}
      >
        {match ? <Check size={13} /> : <X size={13} />}
        {match ? "Both sides landed on the same point" : "Points don't match"}
      </motion.div>
    </div>
  );
}

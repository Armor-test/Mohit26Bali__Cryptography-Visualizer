"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Lock, ShieldCheck, User, Wifi } from "lucide-react";
import { cn } from "@/lib/utils";

export type TLSStage = "client-hello" | "server-hello" | "verify" | "derive" | "app-data";

const PACKETS: Record<TLSStage, { text: string; direction: "toServer" | "toClient" | "both" }[]> = {
  "client-hello": [{ text: "ClientHello + DH pubkey + nonce", direction: "toServer" }],
  "server-hello": [{ text: "ServerHello + DH pubkey + nonce + Certificate", direction: "toClient" }],
  verify: [],
  derive: [],
  "app-data": [{ text: "AES-encrypted request", direction: "toServer" }, { text: "AES-encrypted response", direction: "toClient" }],
};

export function HandshakeDiagram({ stage, locked }: { stage: TLSStage; locked: boolean }) {
  const packets = PACKETS[stage];

  return (
    <div className="flex items-center justify-between gap-4 px-4 py-8">
      <div className="flex w-32 flex-col items-center gap-2">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-accent-blue text-accent-blue">
          <User size={24} />
        </div>
        <div className="font-display text-sm font-semibold">Client</div>
        <div className="text-[10px] text-muted-foreground">your browser</div>
      </div>

      <div className="relative flex-1">
        <div className="mb-2 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          {locked ? (
            <>
              <Lock size={12} className="text-accent-green" /> encrypted channel
            </>
          ) : (
            <>
              <Wifi size={12} /> public channel
            </>
          )}
        </div>
        <div className="relative h-20 rounded-lg border border-dashed border-border">
          <AnimatePresence mode="wait">
            {packets.map((p, i) => (
              <motion.div
                key={`${stage}-${i}`}
                initial={{ left: p.direction === "toClient" ? "80%" : "4%", opacity: 0 }}
                animate={{ left: p.direction === "toClient" ? "4%" : "80%", opacity: [0, 1, 1] }}
                transition={{ duration: 1, ease: "easeInOut", delay: i * 0.3 }}
                style={{ top: i === 0 ? "20%" : "60%" }}
                className={cn(
                  "absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-md border px-3 py-1.5 font-mono text-[10px]",
                  locked ? "border-accent-green/50 bg-accent-green/10 text-accent-green" : "border-border bg-card"
                )}
              >
                {p.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex w-32 flex-col items-center gap-2">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-accent-purple text-accent-purple">
          <ShieldCheck size={24} />
        </div>
        <div className="font-display text-sm font-semibold">Server</div>
        <div className="text-[10px] text-muted-foreground">cryptolab.example</div>
      </div>
    </div>
  );
}

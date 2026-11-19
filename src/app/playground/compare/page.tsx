"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { PanelHeader } from "@/components/playground/panel-header";
import { CaesarCompare } from "@/components/compare/caesar-compare";
import { HashCompare } from "@/components/compare/hash-compare";
import { AvalancheCompare } from "@/components/compare/avalanche-compare";
import { cn } from "@/lib/utils";

const MODES = [
  { id: "caesar", label: "Caesar Cipher", description: "Two independent runs, side by side." },
  { id: "hash", label: "Hash Algorithms", description: "One input, four algorithms at once." },
  { id: "avalanche", label: "Avalanche Effect", description: "One-character change, measured in bits flipped." },
] as const;

export default function ComparePage() {
  const [mode, setMode] = useState<(typeof MODES)[number]["id"]>("caesar");

  return (
    <div className="flex flex-1 flex-col overflow-y-auto">
      <PanelHeader
        title="Compare"
        subtitle="Put two runs — or four algorithms — side by side to see what actually differs."
      />

      <div className="p-6">
        <div className="mb-6 flex items-center gap-1 rounded-xl border border-border bg-background-elevated p-1.5">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={cn(
                "relative flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-colors",
                mode === m.id ? "text-foreground" : "text-muted hover:text-foreground"
              )}
            >
              {mode === m.id && (
                <motion.div
                  layoutId="compare-mode-active"
                  className="absolute inset-0 rounded-lg bg-card"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative z-10">{m.label}</span>
            </button>
          ))}
        </div>

        {mode === "caesar" && <CaesarCompare />}
        {mode === "hash" && <HashCompare />}
        {mode === "avalanche" && <AvalancheCompare />}
      </div>
    </div>
  );
}

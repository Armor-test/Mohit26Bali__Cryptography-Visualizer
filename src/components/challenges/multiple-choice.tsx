"use client";

import type { ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function MultipleChoice({
  options,
  correctIndex,
  selected,
  onSelect,
  explanation,
}: {
  options: ReactNode[];
  correctIndex: number;
  selected: number | null;
  onSelect: (i: number) => void;
  explanation?: string;
}) {
  const revealed = selected !== null;

  return (
    <div className="flex flex-col gap-2">
      {options.map((opt, i) => {
        const isSelected = selected === i;
        const isCorrect = i === correctIndex;
        return (
          <motion.button
            key={i}
            disabled={revealed}
            onClick={() => onSelect(i)}
            whileHover={!revealed ? { scale: 1.01, y: -1 } : undefined}
            whileTap={!revealed ? { scale: 0.99 } : undefined}
            className={cn(
              "flex items-center justify-between rounded-lg border px-4 py-3 text-left font-mono text-sm transition-colors",
              !revealed && "border-border bg-card hover:border-border-hover",
              revealed && isCorrect && "border-accent-green bg-accent-green/10 text-accent-green",
              revealed && isSelected && !isCorrect && "border-red-500/60 bg-red-500/10 text-red-400",
              revealed && !isSelected && !isCorrect && "border-border/50 bg-card/40 opacity-50"
            )}
          >
            <span>{opt}</span>
            {revealed && isCorrect && <Check size={15} />}
            {revealed && isSelected && !isCorrect && <X size={15} />}
          </motion.button>
        );
      })}

      <AnimatePresence>
        {revealed && explanation && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-1 rounded-lg border border-border bg-background-elevated p-3 text-xs leading-relaxed text-muted">
              {explanation}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

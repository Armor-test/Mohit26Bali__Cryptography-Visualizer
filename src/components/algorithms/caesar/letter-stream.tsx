"use client";

import { motion, AnimatePresence } from "framer-motion";
import { buildLetterSteps } from "@/lib/crypto/caesar";
import { cn } from "@/lib/utils";

export function LetterStream({
  text,
  shift,
  activeIndex,
  onHover,
  stepIndex,
}: {
  text: string;
  shift: number;
  activeIndex: number | null;
  onHover: (i: number | null) => void;
  stepIndex: number | null;
}) {
  const steps = buildLetterSteps(text, shift);

  return (
    <div className="flex flex-wrap items-start gap-2">
      <AnimatePresence mode="popLayout">
        {steps.map((step, i) => {
          const dimmed = stepIndex !== null && i > stepIndex;
          return (
            <motion.div
              key={`${i}-${step.char}`}
              layout
              initial={{ opacity: 0, y: -12, scale: 0.85 }}
              animate={{ opacity: dimmed ? 0.25 : 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.85 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              onMouseEnter={() => step.isLetter && onHover(step.originalIndex)}
              onMouseLeave={() => onHover(null)}
              className="flex flex-col items-center gap-1.5"
            >
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-lg border font-mono text-sm transition-colors",
                  step.isLetter
                    ? activeIndex === step.originalIndex
                      ? "border-accent-blue bg-accent-blue/15 text-accent-blue"
                      : "border-border bg-card text-muted"
                    : "border-transparent text-muted-foreground"
                )}
              >
                {step.char}
              </div>
              {step.isLetter ? (
                <motion.div
                  animate={{ rotate: 90 }}
                  className="text-muted-foreground"
                  style={{ fontSize: 10 }}
                >
                  ↓
                </motion.div>
              ) : (
                <div className="h-[10px]" />
              )}
              <motion.div
                key={`out-${i}-${step.char}-${shift}`}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: dimmed ? 0.2 : 1, scale: 1 }}
                transition={{ duration: 0.25, delay: 0.05 }}
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-lg border font-mono text-sm font-semibold transition-colors",
                  step.isLetter
                    ? activeIndex === step.originalIndex
                      ? "border-accent-purple bg-accent-purple/15 text-accent-purple"
                      : "border-border bg-background-elevated text-foreground"
                    : "border-transparent text-muted-foreground"
                )}
              >
                {step.isLetter
                  ? (() => {
                      const upper = step.char.toUpperCase();
                      const shifted = String.fromCharCode(65 + step.shiftedIndex);
                      return step.char === upper ? shifted : shifted.toLowerCase();
                    })()
                  : step.char}
              </motion.div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

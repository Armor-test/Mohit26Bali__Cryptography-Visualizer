"use client";

import { motion } from "framer-motion";
import { ALPHABET, ENGLISH_FREQUENCIES, letterFrequencies } from "@/lib/crypto/caesar";

export function FrequencyChart({ text }: { text: string }) {
  const freq = letterFrequencies(text);
  const max = Math.max(...Object.values(freq), ...Object.values(ENGLISH_FREQUENCIES), 1);

  return (
    <div className="w-full">
      <div className="mb-3 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-accent-blue" /> This text
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-border-hover" /> Typical English
        </span>
      </div>
      <div className="flex h-40 items-end gap-[3px]">
        {ALPHABET.split("").map((letter) => {
          const value = freq[letter];
          const expected = ENGLISH_FREQUENCIES[letter];
          return (
            <div key={letter} className="flex flex-1 flex-col items-center justify-end gap-1">
              <div className="relative flex h-32 w-full items-end justify-center">
                <div
                  className="absolute bottom-0 w-full rounded-t-[2px] bg-border-hover/70"
                  style={{ height: `${(expected / max) * 100}%` }}
                />
                <motion.div
                  className="relative w-[60%] rounded-t-[2px] bg-accent-blue"
                  initial={{ height: 0 }}
                  animate={{ height: `${(value / max) * 100}%` }}
                  transition={{ type: "spring", stiffness: 200, damping: 22 }}
                />
              </div>
              <span className="font-mono text-[9px] text-muted-foreground">{letter}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChallengeHeader } from "./challenge-header";
import { MultipleChoice } from "./multiple-choice";
import { Button } from "@/components/ui/button";
import { generateHashMatchChallenge, type HashMatchChallenge as HashMatchRound } from "@/lib/challenges/hash-challenges";
import { useChallengeProgress } from "@/lib/challenges/use-challenge-progress";

export function HashMatchChallenge({ onBack }: { onBack: () => void }) {
  const { progress, submit } = useChallengeProgress();
  const [round, setRound] = useState<HashMatchRound>(() => generateHashMatchChallenge());
  const [selected, setSelected] = useState<number | null>(null);

  const handleSelect = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    submit("hash-match", i === round.correctIndex);
  };

  const next = () => {
    setRound(generateHashMatchChallenge());
    setSelected(null);
  };

  return (
    <div>
      <ChallengeHeader title="Hash Match" onBack={onBack} progress={progress} />

      <p className="mb-4 text-sm text-muted">
        Exactly one of these three near-identical strings produced this
        SHA-256 hash. The others differ by only a single character — but
        their hashes look nothing alike.
      </p>

      <div className="mb-5 rounded-xl border border-border bg-background-elevated p-5 text-center">
        <div className="mb-1 text-[11px] text-muted-foreground">SHA-256 digest</div>
        <div className="break-all font-mono text-sm text-accent-green">{round.digest}</div>
      </div>

      <MultipleChoice
        options={round.options.map((o) => (o.endsWith(" ") ? `"${o}" (trailing space)` : `"${o}"`))}
        correctIndex={round.correctIndex}
        selected={selected}
        onSelect={handleSelect}
        explanation="This is the avalanche effect in action: capitalizing one letter or adding a trailing space completely scrambles the output. There's no way to tell which input is 'closer' to correct just by looking at the hash — you have to compute it exactly."
      />

      <AnimatePresence>
        {selected !== null && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
            <Button variant="outline" onClick={next}>
              Next challenge
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

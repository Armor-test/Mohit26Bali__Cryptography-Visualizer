"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChallengeHeader } from "./challenge-header";
import { MultipleChoice } from "./multiple-choice";
import { Button } from "@/components/ui/button";
import { generateFrequencyChallenge, type FrequencyChallenge } from "@/lib/challenges/caesar-challenges";
import { useChallengeProgress } from "@/lib/challenges/use-challenge-progress";

export function CaesarFrequencyChallenge({ onBack }: { onBack: () => void }) {
  const { progress, submit } = useChallengeProgress();
  const [round, setRound] = useState<FrequencyChallenge>(() => generateFrequencyChallenge());
  const [selected, setSelected] = useState<number | null>(null);

  const handleSelect = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    submit("caesar-frequency", i === round.correctIndex);
  };

  const next = () => {
    setRound(generateFrequencyChallenge());
    setSelected(null);
  };

  return (
    <div>
      <ChallengeHeader title="Spot the Real English" onBack={onBack} progress={progress} />

      <p className="mb-4 text-sm text-muted">
        This ciphertext was decrypted three different ways, using three
        different shifts. Only one produces real English — the others are
        wrong shifts that happen to look plausible at a glance.
      </p>

      <div className="mb-5 rounded-xl border border-border bg-background-elevated p-5 text-center">
        <div className="mb-1 text-[11px] text-muted-foreground">ciphertext</div>
        <div className="break-all font-mono text-lg text-accent-purple">{round.ciphertext}</div>
      </div>

      <MultipleChoice
        options={round.options}
        correctIndex={round.correctIndex}
        selected={selected}
        onSelect={handleSelect}
        explanation="A correct shift produces a letter-frequency distribution close to typical English (lots of E, T, A). Wrong shifts scramble that pattern into something that only superficially resembles words."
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

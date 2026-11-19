"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChallengeHeader } from "./challenge-header";
import { MultipleChoice } from "./multiple-choice";
import { Button } from "@/components/ui/button";
import { getRandomDHQuestion } from "@/lib/challenges/dh-challenges";
import { useChallengeProgress } from "@/lib/challenges/use-challenge-progress";

export function DHQuizChallenge({ onBack }: { onBack: () => void }) {
  const { progress, submit } = useChallengeProgress();
  const [round, setRound] = useState(() => getRandomDHQuestion());
  const [selected, setSelected] = useState<number | null>(null);

  const handleSelect = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    submit("dh-quiz", i === round.question.correctIndex);
  };

  const next = () => {
    setRound(getRandomDHQuestion(round.index));
    setSelected(null);
  };

  return (
    <div>
      <ChallengeHeader title="Key Exchange Quiz" onBack={onBack} progress={progress} />

      <div className="mb-5 rounded-xl border border-border bg-background-elevated p-5">
        <p className="text-sm leading-relaxed text-foreground">{round.question.question}</p>
      </div>

      <MultipleChoice
        options={round.question.options}
        correctIndex={round.question.correctIndex}
        selected={selected}
        onSelect={handleSelect}
        explanation={round.question.explanation}
      />

      <AnimatePresence>
        {selected !== null && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
            <Button variant="outline" onClick={next}>
              Next question
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

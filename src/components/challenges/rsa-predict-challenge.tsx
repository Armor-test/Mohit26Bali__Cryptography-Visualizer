"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChallengeHeader } from "./challenge-header";
import { MultipleChoice } from "./multiple-choice";
import { Button } from "@/components/ui/button";
import { generateRSAPredictChallenge, type RSAPredictChallenge as RSAPredictRound } from "@/lib/challenges/rsa-challenges";
import { useChallengeProgress } from "@/lib/challenges/use-challenge-progress";

export function RSAPredictChallenge({ onBack }: { onBack: () => void }) {
  const { progress, submit } = useChallengeProgress();
  const [round, setRound] = useState<RSAPredictRound>(() => generateRSAPredictChallenge());
  const [selected, setSelected] = useState<number | null>(null);

  const handleSelect = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    submit("rsa-predict", i === round.correctIndex);
  };

  const next = () => {
    setRound(generateRSAPredictChallenge());
    setSelected(null);
  };

  return (
    <div>
      <ChallengeHeader title="Predict the Ciphertext" onBack={onBack} progress={progress} />

      <p className="mb-4 text-sm text-muted">
        Given the public key below, which of these is the correct RSA
        encryption of the character shown?
      </p>

      <div className="mb-5 rounded-xl border border-border bg-background-elevated p-5">
        <div className="mb-3 flex flex-wrap gap-3 font-mono text-sm">
          <div className="rounded-md bg-card px-3 py-1.5">
            e = <span className="text-accent-blue">{round.keys.e}</span>
          </div>
          <div className="rounded-md bg-card px-3 py-1.5">
            n = <span className="text-accent-blue">{round.keys.n}</span>
          </div>
        </div>
        <div className="text-center">
          <div className="mb-1 text-[11px] text-muted-foreground">character to encrypt</div>
          <div className="font-mono text-3xl font-semibold text-foreground">{round.char}</div>
          <div className="mt-1 font-mono text-xs text-muted-foreground">code = {round.code}</div>
        </div>
      </div>

      <MultipleChoice
        options={round.options.map((o) => `c = ${o}`)}
        correctIndex={round.correctIndex}
        selected={selected}
        onSelect={handleSelect}
        explanation={`c = m^e mod n = ${round.code}^${round.keys.e} mod ${round.keys.n} = ${round.correctCipher}. The wrong options are nearby numbers or use a slightly different exponent — plausible only if you don't actually run the modular exponentiation.`}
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

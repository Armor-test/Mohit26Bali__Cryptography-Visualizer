"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X } from "lucide-react";
import { ChallengeHeader } from "./challenge-header";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { generateCrackChallenge, type CrackChallenge } from "@/lib/challenges/caesar-challenges";
import { caesarDecrypt } from "@/lib/crypto/caesar";
import { useChallengeProgress } from "@/lib/challenges/use-challenge-progress";
import { cn } from "@/lib/utils";

export function CaesarCrackChallenge({ onBack }: { onBack: () => void }) {
  const { progress, submit } = useChallengeProgress();
  const [round, setRound] = useState<CrackChallenge>(() => generateCrackChallenge());
  const [guess, setGuess] = useState(0);
  const [answered, setAnswered] = useState(false);

  const correct = answered && guess === round.correctShift;
  const preview = caesarDecrypt(round.ciphertext, guess);

  const handleSubmit = () => {
    if (answered) return;
    setAnswered(true);
    submit("caesar-crack", guess === round.correctShift);
  };

  const next = () => {
    setRound(generateCrackChallenge());
    setGuess(0);
    setAnswered(false);
  };

  return (
    <div>
      <ChallengeHeader title="Crack the Cipher" onBack={onBack} progress={progress} />

      <p className="mb-4 text-sm text-muted">
        This message was encrypted with an unknown Caesar shift. Adjust the
        slider until you find the right one, then submit your guess.
      </p>

      <div className="mb-5 rounded-xl border border-border bg-background-elevated p-5 text-center">
        <div className="mb-1 text-[11px] text-muted-foreground">ciphertext</div>
        <div className="break-all font-mono text-lg text-accent-purple">{round.ciphertext}</div>
      </div>

      <div className="mb-5 rounded-xl border border-border bg-card p-5">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Your guess (shift)</span>
          <span className="font-mono text-foreground">{guess}</span>
        </div>
        <Slider min={0} max={25} step={1} value={[guess]} onValueChange={([v]) => setGuess(v)} disabled={answered} />
        <div className="mt-3 break-all rounded-lg bg-background-elevated px-3 py-2 font-mono text-sm text-muted">
          {preview}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!answered ? (
          <motion.div key="submit" exit={{ opacity: 0 }}>
            <Button variant="gradient" onClick={handleSubmit}>
              Submit guess
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "rounded-xl border p-5",
              correct ? "border-accent-green/40 bg-accent-green/5" : "border-red-500/40 bg-red-500/5"
            )}
          >
            <div className="mb-2 flex items-center gap-2 font-medium">
              {correct ? (
                <>
                  <Check size={16} className="text-accent-green" />
                  <span className="text-accent-green">Correct! Shift was {round.correctShift}.</span>
                </>
              ) : (
                <>
                  <X size={16} className="text-red-400" />
                  <span className="text-red-400">Not quite — the real shift was {round.correctShift}.</span>
                </>
              )}
            </div>
            <div className="mb-4 font-mono text-sm text-muted">
              Plaintext: <span className="text-foreground">{round.plaintext}</span>
            </div>
            <Button variant="outline" onClick={next}>
              Next challenge
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

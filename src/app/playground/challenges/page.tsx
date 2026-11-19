"use client";

import { useState } from "react";
import { PanelHeader } from "@/components/playground/panel-header";
import { ChallengeSelector } from "@/components/challenges/challenge-selector";
import { CaesarCrackChallenge } from "@/components/challenges/caesar-crack-challenge";
import { CaesarFrequencyChallenge } from "@/components/challenges/caesar-frequency-challenge";
import { HashMatchChallenge } from "@/components/challenges/hash-match-challenge";
import { DHQuizChallenge } from "@/components/challenges/dh-quiz-challenge";
import { RSAPredictChallenge } from "@/components/challenges/rsa-predict-challenge";
import { useChallengeProgress } from "@/lib/challenges/use-challenge-progress";
import type { ChallengeType } from "@/lib/challenges/progress";

export default function ChallengesPage() {
  const [selected, setSelected] = useState<ChallengeType | null>(null);
  const { progress } = useChallengeProgress();

  return (
    <div className="flex flex-1 flex-col overflow-y-auto">
      <PanelHeader
        title="Challenges"
        subtitle="Test what you've learned. Every challenge uses the same crypto engines as the playground."
      />
      <div className="p-6">
        {selected === null && <ChallengeSelector progress={progress} onSelect={setSelected} />}
        {selected === "caesar-crack" && <CaesarCrackChallenge onBack={() => setSelected(null)} />}
        {selected === "caesar-frequency" && <CaesarFrequencyChallenge onBack={() => setSelected(null)} />}
        {selected === "hash-match" && <HashMatchChallenge onBack={() => setSelected(null)} />}
        {selected === "dh-quiz" && <DHQuizChallenge onBack={() => setSelected(null)} />}
        {selected === "rsa-predict" && <RSAPredictChallenge onBack={() => setSelected(null)} />}
      </div>
    </div>
  );
}

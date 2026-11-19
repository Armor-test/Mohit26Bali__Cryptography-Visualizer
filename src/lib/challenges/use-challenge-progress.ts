"use client";

import { useEffect, useState } from "react";
import {
  loadProgress,
  recordAttempt,
  type ChallengeProgress,
  type ChallengeType,
} from "./progress";

export function useChallengeProgress() {
  // Empty on first render (server and client must match); real localStorage
  // state loads client-side on mount, same pattern as other randomized state.
  const [progress, setProgress] = useState<ChallengeProgress>({
    streak: 0,
    totalCorrect: 0,
    totalAttempts: 0,
    byType: {},
  });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional client-only localStorage read to avoid SSR/client mismatch
    setProgress(loadProgress());
    setLoaded(true);
  }, []);

  const submit = (type: ChallengeType, correct: boolean) => {
    setProgress((prev) => recordAttempt(prev, type, correct));
  };

  return { progress, loaded, submit };
}

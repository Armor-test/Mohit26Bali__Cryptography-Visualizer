"use client";

const STORAGE_KEY = "cryptolab.challenge-progress.v1";

export type ChallengeType =
  | "caesar-crack"
  | "caesar-frequency"
  | "hash-match"
  | "dh-quiz"
  | "rsa-predict";

export interface ChallengeStats {
  attempts: number;
  correct: number;
  bestStreak: number;
}

export interface ChallengeProgress {
  streak: number;
  totalCorrect: number;
  totalAttempts: number;
  byType: Partial<Record<ChallengeType, ChallengeStats>>;
}

function emptyProgress(): ChallengeProgress {
  return { streak: 0, totalCorrect: 0, totalAttempts: 0, byType: {} };
}

export function loadProgress(): ChallengeProgress {
  if (typeof window === "undefined") return emptyProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw);
    return { ...emptyProgress(), ...parsed };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress: ChallengeProgress) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function recordAttempt(
  progress: ChallengeProgress,
  type: ChallengeType,
  correct: boolean
): ChallengeProgress {
  const prevStats = progress.byType[type] ?? { attempts: 0, correct: 0, bestStreak: 0 };
  const streak = correct ? progress.streak + 1 : 0;

  const nextStats: ChallengeStats = {
    attempts: prevStats.attempts + 1,
    correct: prevStats.correct + (correct ? 1 : 0),
    bestStreak: Math.max(prevStats.bestStreak, streak),
  };

  const next: ChallengeProgress = {
    streak,
    totalCorrect: progress.totalCorrect + (correct ? 1 : 0),
    totalAttempts: progress.totalAttempts + 1,
    byType: { ...progress.byType, [type]: nextStats },
  };

  saveProgress(next);
  return next;
}

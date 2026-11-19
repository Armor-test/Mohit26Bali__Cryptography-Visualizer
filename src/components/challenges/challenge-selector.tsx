"use client";

import { motion } from "framer-motion";
import { Binary, Flame, KeyRound, Lock, ShieldAlert, Trophy } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { ChallengeProgress, ChallengeType } from "@/lib/challenges/progress";

export interface ChallengeMeta {
  type: ChallengeType;
  title: string;
  description: string;
  icon: typeof Lock;
  color: string;
}

export const CHALLENGE_LIST: ChallengeMeta[] = [
  {
    type: "caesar-crack",
    title: "Crack the Cipher",
    description: "Find the shift used to encrypt a hidden message.",
    icon: Lock,
    color: "var(--accent-blue)",
  },
  {
    type: "caesar-frequency",
    title: "Spot the Real English",
    description: "Three decryptions, one correct shift. Pick it out.",
    icon: Lock,
    color: "var(--accent-blue)",
  },
  {
    type: "hash-match",
    title: "Hash Match",
    description: "Which near-identical input actually produced this hash?",
    icon: Binary,
    color: "var(--accent-purple)",
  },
  {
    type: "dh-quiz",
    title: "Key Exchange Quiz",
    description: "Conceptual questions about Diffie-Hellman security.",
    icon: KeyRound,
    color: "var(--accent-green)",
  },
  {
    type: "rsa-predict",
    title: "Predict the Ciphertext",
    description: "Compute RSA encryption faster than the distractors.",
    icon: ShieldAlert,
    color: "var(--accent-blue)",
  },
];

export function ChallengeSelector({
  progress,
  onSelect,
}: {
  progress: ChallengeProgress;
  onSelect: (type: ChallengeType) => void;
}) {
  const accuracy =
    progress.totalAttempts > 0 ? Math.round((progress.totalCorrect / progress.totalAttempts) * 100) : null;

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-3">
        <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm">
          <Flame size={15} className={progress.streak > 0 ? "text-accent-purple" : "text-muted-foreground"} />
          <span className="font-mono font-semibold">{progress.streak}</span>
          <span className="text-muted-foreground">current streak</span>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm">
          <Trophy size={15} className="text-accent-green" />
          <span className="font-mono font-semibold">{progress.totalCorrect}</span>
          <span className="text-muted-foreground">solved</span>
        </div>
        {accuracy !== null && (
          <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm">
            <span className="font-mono font-semibold">{accuracy}%</span>
            <span className="text-muted-foreground">accuracy</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CHALLENGE_LIST.map((c, i) => {
          const stats = progress.byType[c.type];
          return (
            <motion.div
              key={c.type}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              whileHover={{ y: -4 }}
            >
              <Card
                // A clickable card must also work from the keyboard and be announced as a button.
                role="button"
                tabIndex={0}
                aria-label={`${c.title}: ${c.description}`}
                onClick={() => onSelect(c.type)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(c.type);
                  }
                }}
                className="h-full cursor-pointer overflow-hidden p-6 transition-colors hover:border-border-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue/60"
              >
                <div
                  className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-background-elevated"
                  style={{ color: c.color }}
                >
                  <c.icon size={20} />
                </div>
                <h3 className="font-display text-base font-semibold">{c.title}</h3>
                <p className="mt-1 text-sm text-muted">{c.description}</p>
                {stats && (
                  <div className="mt-3 text-[11px] text-muted-foreground">
                    {stats.correct}/{stats.attempts} solved · best streak {stats.bestStreak}
                  </div>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

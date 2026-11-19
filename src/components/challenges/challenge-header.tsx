"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ChallengeProgress } from "@/lib/challenges/progress";

export function ChallengeHeader({
  title,
  onBack,
  progress,
}: {
  title: string;
  onBack: () => void;
  progress: ChallengeProgress;
}) {
  return (
    <div className="mb-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Button size="icon" variant="ghost" onClick={onBack} aria-label="Back to challenge list">
          <ArrowLeft size={16} />
        </Button>
        <h2 className="font-display text-lg font-semibold">{title}</h2>
      </div>
      <motion.div
        key={progress.streak}
        initial={{ scale: 1.15 }}
        animate={{ scale: 1 }}
        className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs"
      >
        <Flame size={13} className={progress.streak > 0 ? "text-accent-purple" : "text-muted-foreground"} />
        <span className="font-mono font-semibold">{progress.streak}</span>
        <span className="text-muted-foreground">streak</span>
      </motion.div>
    </div>
  );
}

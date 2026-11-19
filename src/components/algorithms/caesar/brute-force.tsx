"use client";

import { motion, AnimatePresence } from "framer-motion";
import { bruteForceAll } from "@/lib/crypto/caesar";
import { PlaybackBar } from "@/components/playback/playback-bar";
import { usePlayback } from "@/hooks/use-playback";
import { cn } from "@/lib/utils";

export function BruteForce({
  cipherText,
  onPause,
}: {
  cipherText: string;
  onPause?: (details: string) => void;
}) {
  const attempts = bruteForceAll(cipherText);
  const byShift = [...attempts].sort((a, b) => a.shift - b.shift);
  const bestShift = attempts[0]?.shift;
  const bestAttempt = byShift.find((a) => a.shift === bestShift);

  const player = usePlayback({
    totalFrames: 26,
    minFrame: -1,
    frameDurationMs: 160,
    onPause: (frame) => {
      if (frame >= 25) {
        onPause?.(
          `Tried all 26 shifts on "${cipherText}". Shift ${bestShift} scored best by chi-squared frequency analysis, decrypting to "${bestAttempt?.text}".`
        );
      } else {
        onPause?.(
          `Manually paused the brute-force scan at shift ${frame + 1} of 26 while cracking "${cipherText}".`
        );
      }
    },
  });

  return (
    <div>
      <div className="mb-4">
        <PlaybackBar
          playing={player.playing}
          onToggle={player.toggle}
          onNext={player.next}
          onPrev={player.prev}
          onReplay={player.replay}
          speed={player.speed}
          onSpeedChange={player.setSpeed}
          frame={player.frame}
          totalFrames={26}
          disableNext={player.isAtEnd}
          disablePrev={player.isAtStart}
          label={`shift ${Math.max(player.frame + 1, 0)}/26`}
        />
        {!cipherText && (
          <div className="mt-2 text-xs text-muted-foreground">Enter text to crack it</div>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        {byShift.map((attempt) => {
          const revealed = attempt.shift <= player.frame;
          const isBest = attempt.shift === bestShift;
          return (
            <motion.div
              key={attempt.shift}
              initial={false}
              animate={{
                opacity: revealed ? 1 : 0.3,
                x: 0,
              }}
              className={cn(
                "flex items-center gap-3 rounded-md border px-3 py-1.5 text-xs transition-colors",
                isBest && revealed
                  ? "border-accent-green/60 bg-accent-green/10"
                  : "border-border/60 bg-card/40"
              )}
            >
              <span className="w-10 shrink-0 font-mono text-muted-foreground">
                {attempt.shift.toString().padStart(2, "0")}
              </span>
              <span className="flex-1 truncate font-mono">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={revealed ? "on" : "off"}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {revealed ? attempt.text || "—" : "?".repeat(Math.min(attempt.text.length, 40))}
                  </motion.span>
                </AnimatePresence>
              </span>
              {isBest && revealed && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="shrink-0 rounded-full bg-accent-green/20 px-2 py-0.5 font-mono text-[10px] font-medium text-accent-green"
                >
                  best match
                </motion.span>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SHA256_H0, type Sha256Trace } from "@/lib/crypto/sha256";
import { PlaybackBar } from "@/components/playback/playback-bar";
import { usePlayback } from "@/hooks/use-playback";
import { cn } from "@/lib/utils";

const REGISTER_NAMES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
const ROUNDS_PER_BLOCK = 65; // round 0 (initial state) .. round 64 (after final round)

function hex(n: number) {
  return (n >>> 0).toString(16).padStart(8, "0");
}

export function CompressionView({
  trace,
  onPause,
}: {
  trace: Sha256Trace;
  onPause?: (details: string) => void;
}) {
  const totalFrames = trace.blocks.length * ROUNDS_PER_BLOCK;

  const player = usePlayback({
    totalFrames,
    frameDurationMs: 45,
    onPause: (frame) => {
      const blockIndex = Math.floor(frame / ROUNDS_PER_BLOCK);
      const round = frame % ROUNDS_PER_BLOCK;
      const block = trace.blocks[blockIndex];
      const state = block.rounds[round];
      if (frame >= totalFrames - 1) {
        onPause?.(
          `Finished all ${trace.blocks.length} block(s). Final working registers: ` +
            REGISTER_NAMES.map((n) => `${n}=${hex(block.rounds[64][n])}`).join(", ")
        );
      } else {
        onPause?.(
          `Manually paused compression at block ${blockIndex + 1}/${trace.blocks.length}, round ${round}/64. ` +
            `Registers: ` +
            REGISTER_NAMES.map((n) => `${n}=${hex(state[n])}`).join(", ")
        );
      }
    },
  });

  const blockIndex = Math.floor(player.frame / ROUNDS_PER_BLOCK);
  const round = player.frame % ROUNDS_PER_BLOCK;
  const block = trace.blocks[blockIndex];
  const state = block.rounds[round];
  const prevState = round > 0 ? block.rounds[round - 1] : null;

  const changed = useMemo(() => {
    if (!prevState) return new Set<string>();
    const set = new Set<string>();
    REGISTER_NAMES.forEach((name) => {
      if (state[name] !== prevState[name]) set.add(name);
    });
    return set;
  }, [state, prevState]);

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
          totalFrames={totalFrames}
          disableNext={player.isAtEnd}
          disablePrev={player.isAtStart}
          label={`block ${blockIndex + 1}/${trace.blocks.length} · round ${round}/64`}
        />
      </div>

      {trace.blocks.length > 1 && (
        <div className="mb-4 flex gap-1.5">
          {trace.blocks.map((b, i) => (
            <button
              key={b.index}
              onClick={() => player.goTo(i * ROUNDS_PER_BLOCK)}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors",
                i === blockIndex ? "bg-accent-blue" : i < blockIndex ? "bg-accent-blue/40" : "bg-border"
              )}
            />
          ))}
        </div>
      )}

      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {REGISTER_NAMES.map((name) => (
          <div
            key={name}
            className={cn(
              "flex flex-col items-center gap-1 rounded-lg border p-2 transition-colors",
              changed.has(name)
                ? "border-accent-cyan bg-accent-cyan/10"
                : "border-border bg-card"
            )}
          >
            <span className="text-[10px] uppercase text-muted-foreground">{name}</span>
            <AnimatePresence mode="wait">
              <motion.span
                key={`${name}-${state[name]}`}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.18 }}
                className="font-mono text-[10px] text-foreground"
              >
                {hex(state[name])}
              </motion.span>
            </AnimatePresence>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-lg border border-border bg-background-elevated p-3">
        <div className="mb-1.5 text-[11px] font-medium text-muted-foreground">
          Running hash state (H0..H7) after block {blockIndex + 1}
        </div>
        <div className="flex flex-wrap gap-1.5 font-mono text-[11px] text-accent-purple">
          {(round >= 64
            ? block.hAfter
            : blockIndex === 0
              ? SHA256_H0
              : trace.blocks[blockIndex - 1].hAfter
          ).map((h, i) => (
            <span key={i} className="rounded bg-accent-purple/10 px-1.5 py-0.5">
              {hex(h)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

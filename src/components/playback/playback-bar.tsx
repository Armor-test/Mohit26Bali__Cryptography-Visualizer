"use client";

import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PLAYBACK_SPEEDS, type PlaybackSpeed } from "@/hooks/use-playback";
import { cn } from "@/lib/utils";

export function PlaybackBar({
  playing,
  onToggle,
  onNext,
  onPrev,
  onReplay,
  speed,
  onSpeedChange,
  frame,
  totalFrames,
  disableNext,
  disablePrev,
  label,
}: {
  playing: boolean;
  onToggle: () => void;
  onNext: () => void;
  onPrev: () => void;
  onReplay: () => void;
  speed: PlaybackSpeed;
  onSpeedChange: (s: PlaybackSpeed) => void;
  frame: number;
  totalFrames: number;
  disableNext?: boolean;
  disablePrev?: boolean;
  label?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" variant="gradient" onClick={onToggle}>
        {playing ? <Pause size={13} /> : <Play size={13} />}
        {playing ? "Pause" : "Play"}
      </Button>
      <Button size="sm" variant="outline" onClick={onPrev} disabled={disablePrev} aria-label="Previous step">
        <SkipBack size={13} />
      </Button>
      <Button size="sm" variant="outline" onClick={onNext} disabled={disableNext} aria-label="Next step">
        <SkipForward size={13} />
      </Button>
      <Button size="sm" variant="ghost" onClick={onReplay}>
        <RotateCcw size={13} /> Replay
      </Button>

      <div className="ml-auto flex items-center gap-2">
        <div role="group" aria-label="Playback speed" className="flex items-center gap-0.5 rounded-lg border border-border bg-card p-0.5">
          {PLAYBACK_SPEEDS.map((s) => (
            <button
              key={s}
              onClick={() => onSpeedChange(s)}
              aria-pressed={speed === s}
              aria-label={`${s}x speed`}
              className={cn(
                "rounded-md px-2 py-1 font-mono text-[11px] transition-colors",
                speed === s ? "bg-background-elevated text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {s}x
            </button>
          ))}
        </div>
        {label ?? (
          <span className="font-mono text-xs text-muted-foreground">
            {frame + 1}/{totalFrames}
          </span>
        )}
      </div>
    </div>
  );
}

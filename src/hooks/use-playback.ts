"use client";

import { useEffect, useState } from "react";

export const PLAYBACK_SPEEDS = [0.25, 0.5, 1, 2] as const;
export type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number];

export interface UsePlaybackOptions {
  /** Number of addressable frames; valid indices run minFrame..totalFrames-1. */
  totalFrames: number;
  /** Lowest valid frame index. Use -1 for a "nothing revealed yet" starting state. */
  minFrame?: number;
  /** Baseline ms between frames at 1x speed. */
  frameDurationMs?: number;
  /** Fired when playback pauses, whether by user action or reaching the end. */
  onPause?: (frame: number) => void;
}

export interface UsePlaybackResult {
  frame: number;
  playing: boolean;
  speed: PlaybackSpeed;
  setSpeed: (s: PlaybackSpeed) => void;
  isAtEnd: boolean;
  isAtStart: boolean;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  replay: () => void;
  goTo: (frame: number) => void;
}

export function usePlayback({
  totalFrames,
  minFrame = 0,
  frameDurationMs = 500,
  onPause,
}: UsePlaybackOptions): UsePlaybackResult {
  const maxFrame = totalFrames - 1;
  const [frame, setFrame] = useState(minFrame);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);

  useEffect(() => {
    if (!playing) return;
    if (frame >= maxFrame) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- timer-driven playback loop reaching its natural end
      setPlaying(false);
      onPause?.(frame);
      return;
    }
    const t = setTimeout(() => setFrame((f) => Math.min(f + 1, maxFrame)), frameDurationMs / speed);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, frame, speed, maxFrame, frameDurationMs]);

  const play = () => {
    if (frame >= maxFrame) setFrame(minFrame);
    setPlaying(true);
  };

  const pause = () => {
    setPlaying(false);
    onPause?.(frame);
  };

  const toggle = () => (playing ? pause() : play());

  const next = () => {
    setPlaying(false);
    setFrame((f) => Math.min(f + 1, maxFrame));
  };

  const prev = () => {
    setPlaying(false);
    setFrame((f) => Math.max(f - 1, minFrame));
  };

  const replay = () => {
    setPlaying(false);
    setFrame(minFrame);
  };

  const goTo = (target: number) => {
    setPlaying(false);
    setFrame(Math.min(Math.max(target, minFrame), maxFrame));
  };

  return {
    frame,
    playing,
    speed,
    setSpeed,
    isAtEnd: frame >= maxFrame,
    isAtStart: frame <= minFrame,
    play,
    pause,
    toggle,
    next,
    prev,
    replay,
    goTo,
  };
}

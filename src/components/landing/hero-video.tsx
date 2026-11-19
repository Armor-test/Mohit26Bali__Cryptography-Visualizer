"use client";

import { useEffect, useRef, useState } from "react";

export function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional client-only media-query read, mirrors the existing localStorage/randomization pattern
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (reducedMotion) {
      video.pause();
    } else {
      video.play().catch(() => {
        // Autoplay can be blocked in some contexts; the static gradient/grid
        // layers already carry the hero visually, so this is a silent no-op.
      });
    }
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <video
        ref={videoRef}
        className="h-full w-full object-cover transition-opacity duration-1000"
        style={{ opacity: loaded ? 0.4 : 0, mixBlendMode: "screen" }}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onCanPlay={() => setLoaded(true)}
      >
        <source src="/video/video.mp4" type="video/mp4" />
      </video>

      {/* Vignette + center clean-zone so headline text stays crisp — motion
          reads mostly around the edges, matching the "clean center" brief. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_50%_at_50%_38%,rgba(8,9,12,0.92)_0%,rgba(8,9,12,0.55)_45%,transparent_75%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,9,12,0.5)_0%,transparent_20%,transparent_65%,rgba(8,9,12,0.95)_100%)]" />
    </div>
  );
}

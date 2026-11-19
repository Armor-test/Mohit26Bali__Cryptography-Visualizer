"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

export function StatCounter({
  value,
  suffix = "%",
  label,
  color,
}: {
  value: number;
  suffix?: string;
  label: string;
  color: string;
}) {
  const [display, setDisplay] = useState(0);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    const start = display;
    const startTime = performance.now();
    const duration = 500;

    function tick(now: number) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(start + (value - start) * eased);
      if (t < 1) frame.current = requestAnimationFrame(tick);
    }
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-background-elevated p-5 text-center"
    >
      <div className="font-display text-4xl font-semibold" style={{ color }}>
        {display.toFixed(1)}
        {suffix}
      </div>
      <div className="mt-1 text-xs text-muted-foreground">{label}</div>
    </motion.div>
  );
}

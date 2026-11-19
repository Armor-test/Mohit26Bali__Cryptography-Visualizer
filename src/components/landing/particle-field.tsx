"use client";

import { useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

export function ParticleField() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 40, damping: 20, mass: 0.5 });
  const springY = useSpring(mouseY, { stiffness: 40, damping: 20, mass: 0.5 });

  // Two parallax depths: blobs barely move (furthest), the grid drifts a
  // little more.
  const blobX = useTransform(springX, (v) => v * 8);
  const blobY = useTransform(springY, (v) => v * 8);
  const gridX = useTransform(springX, (v) => v * 14);
  const gridY = useTransform(springY, (v) => v * 14);

  useEffect(() => {
    function handleMove(e: MouseEvent) {
      mouseX.set((e.clientX / window.innerWidth - 0.5) * 2);
      mouseY.set((e.clientY / window.innerHeight - 0.5) * 2);
    }
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, [mouseX, mouseY]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Gradient mesh blobs — furthest layer, barely parallaxes */}
      <motion.div style={{ x: blobX, y: blobY }} className="absolute inset-0">
        <motion.div
          className="absolute -left-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-accent-blue/30 blur-[120px]"
          style={{ animation: "float 9s ease-in-out infinite" }}
        />
        <motion.div
          className="absolute right-[-10rem] top-10 h-[28rem] w-[28rem] rounded-full bg-accent-purple/30 blur-[120px]"
          style={{ animation: "float 11s ease-in-out infinite reverse" }}
        />
        <motion.div
          className="absolute bottom-[-12rem] left-1/3 h-[26rem] w-[26rem] rounded-full bg-accent-cyan/20 blur-[120px]"
          style={{ animation: "float 13s ease-in-out infinite" }}
        />
      </motion.div>

      {/* Grid — middle layer */}
      <motion.div
        style={{ x: gridX, y: gridY }}
        className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_60%_60%_at_50%_20%,black_10%,transparent_75%)]"
      />
    </div>
  );
}

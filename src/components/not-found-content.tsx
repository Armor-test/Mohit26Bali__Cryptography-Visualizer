"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Home, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";

const HEX_CHARS = "0123456789abcdef";
const TARGET = "404 NOT FOUND";

function randomHex(length: number) {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)];
  }
  return out;
}

function ScrambleText() {
  const [text, setText] = useState(TARGET);

  useEffect(() => {
    let frame = 0;
    const totalFrames = 18;
    const interval = setInterval(() => {
      frame++;
      if (frame >= totalFrames) {
        setText(TARGET);
        clearInterval(interval);
        return;
      }
      const revealCount = Math.floor((frame / totalFrames) * TARGET.length);
      setText(
        TARGET.split("")
          .map((ch, i) => {
            if (ch === " ") return " ";
            if (i < revealCount) return ch;
            return HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)].toUpperCase();
          })
          .join("")
      );
    }, 55);
    return () => clearInterval(interval);
  }, []);

  return <span className="font-mono">{text}</span>;
}

export function NotFoundContent() {
  const [hexRow, setHexRow] = useState(() => "0".repeat(48));

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- randomizes on mount to avoid SSR/client mismatch, then keeps animating
    setHexRow(randomHex(48));
    const interval = setInterval(() => {
      setHexRow(randomHex(48));
    }, 900);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative flex min-h-[92vh] flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/3 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-purple/10 blur-[120px]" />
        <div className="absolute left-1/3 top-2/3 h-[24rem] w-[24rem] rounded-full bg-accent-blue/10 blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-card/80 backdrop-blur"
      >
        <LockKeyhole className="text-accent-purple" size={26} />
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
        className="mb-3 select-none break-all font-mono text-[11px] text-muted-foreground/60"
        aria-hidden="true"
      >
        {hexRow}
      </motion.p>

      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
        className="text-balance font-display text-4xl font-semibold tracking-tight sm:text-5xl"
      >
        <ScrambleText />
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="mt-4 max-w-md text-balance text-muted"
      >
        This page couldn&apos;t be decrypted — it doesn&apos;t exist, or the key you followed
        was wrong.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.5 }}
        className="mt-10 flex flex-wrap items-center justify-center gap-4"
      >
        <Button asChild variant="gradient" size="lg">
          <Link href="/" className="group">
            <Home className="mr-1" size={16} /> Back to Home
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/playground" className="group">
            Enter the Playground{" "}
            <ArrowRight className="ml-1 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Button>
      </motion.div>
    </section>
  );
}

"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ArrowRight, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ParticleField } from "./particle-field";
import { HeroVideo } from "./hero-video";

const PREFIX = "Learn Cryptography by";
const PHRASES = [
  "Watching It Work",
  "Breaking It Down",
  "Hashing It Out",
  "Encrypting It Live",
  "Learning How It Works",
];

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.018 },
  },
};

const wordVariant = {
  hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
  },
};

export function Hero() {
  const words = PREFIX.split(" ");
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setPhraseIndex((i) => (i + 1) % PHRASES.length);
    }, 3000);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="relative flex min-h-[92vh] flex-col items-center justify-center overflow-hidden px-6 pt-24 text-center">
      <HeroVideo />
      <ParticleField />

      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-4 py-1.5 text-xs font-medium text-muted backdrop-blur"
      >
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-green opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent-green" />
        </span>
        Interactive cryptography, visualized in real time
      </motion.div>

      <motion.h1
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 max-w-4xl text-balance font-display text-5xl font-semibold leading-[1.08] tracking-tight sm:text-6xl md:text-7xl"
      >
        {words.map((word, i) => (
          <span key={i} className="inline-block overflow-hidden pb-1 pr-4 align-top">
            <motion.span variants={wordVariant} className="inline-block">
              {word}
            </motion.span>
          </span>
        ))}
        <span className="inline-block overflow-hidden pb-1 align-top">
          <motion.span variants={wordVariant} className="inline-block">
            <AnimatePresence mode="wait">
              <motion.span
                key={phraseIndex}
                initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -14, filter: "blur(6px)" }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="inline-block text-gradient"
              >
                {PHRASES[phraseIndex]}
              </motion.span>
            </AnimatePresence>
          </motion.span>
        </span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mt-6 max-w-xl text-balance text-lg text-muted"
      >
        CryptoLab turns ciphers, hashes, and key exchange into animations you can
        touch — step through every transformation instead of just reading about it.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.75, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mt-10 flex flex-wrap items-center justify-center gap-4"
      >
        <Button asChild variant="gradient" size="lg">
          <Link href="/playground" className="group">
            Enter the Playground{" "}
            <ArrowRight className="ml-1 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/playground/caesar">
            <PlayCircle className="mr-1" /> Watch a Cipher Run
          </Link>
        </Button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.8 }}
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="h-9 w-5 rounded-full border border-border/80"
        >
          <motion.div
            animate={{ y: [4, 14, 4], opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="mx-auto mt-1.5 h-1.5 w-1.5 rounded-full bg-accent-blue"
          />
        </motion.div>
      </motion.div>
    </section>
  );
}

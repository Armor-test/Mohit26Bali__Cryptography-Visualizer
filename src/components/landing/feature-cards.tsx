"use client";

import { motion } from "framer-motion";
import {
  Binary,
  FileSignature,
  Globe,
  Grid3x3,
  KeyRound,
  KeySquare,
  Lock,
  Sparkles,
  Ticket,
} from "lucide-react";
import { Card } from "@/components/ui/card";

const features = [
  {
    icon: Lock,
    title: "Caesar Cipher, Live",
    description:
      "Watch letters slide around a rotating alphabet wheel as you shift, then break it yourself with an animated brute-force attack.",
    color: "var(--accent-blue)",
  },
  {
    icon: Grid3x3,
    title: "AES & Block Cipher Modes",
    description:
      "A real AES-128 engine, round by round — then watch ECB leak an entire image's shape while CBC turns it to pure noise.",
    color: "var(--accent-green)",
  },
  {
    icon: Binary,
    title: "Hashing & the Avalanche Effect",
    description:
      "Follow a message through SHA-256 block by block, then flip one character and watch a full bit-diff heatmap ripple across the output.",
    color: "var(--accent-purple)",
  },
  {
    icon: KeyRound,
    title: "Diffie-Hellman & Elliptic Curves",
    description:
      "Two ways to agree on a secret without ever sending it — classic modular exponentiation, and the geometric curve math that replaced it.",
    color: "var(--accent-cyan)",
  },
  {
    icon: FileSignature,
    title: "RSA & Digital Signatures",
    description:
      "Generate keypairs with every prime and modulus animated on screen, then run RSA in reverse to sign and verify a message.",
    color: "var(--accent-blue)",
  },
  {
    icon: Globe,
    title: "TLS Handshake",
    description:
      "What actually happens between typing a URL and the padlock appearing — built from every module above, chained into one real protocol.",
    color: "var(--accent-purple)",
  },
  {
    icon: KeySquare,
    title: "Password Storage Lab",
    description:
      "Watch a real rainbow-table attack crack an unsalted password instantly, then fail completely once salting and slow hashing are added.",
    color: "var(--accent-green)",
  },
  {
    icon: Ticket,
    title: "JWT Visualizer",
    description:
      "Paste any real JSON Web Token to decode its header and payload, then verify its signature live with your browser's own WebCrypto.",
    color: "var(--accent-cyan)",
  },
  {
    icon: Sparkles,
    title: "Challenges & Compare",
    description:
      "Crack ciphers, predict frequencies, and solve key-exchange puzzles — or put two algorithms side by side and watch what actually differs.",
    color: "var(--accent-purple)",
  },
];

export function FeatureCards() {
  return (
    <section className="relative mx-auto max-w-6xl px-6 py-28">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="mb-16 text-center"
      >
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Every algorithm, made visible
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-muted">
          Each module has its own visual identity — built to teach through motion,
          not just display a final answer.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55, delay: (i % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -6 }}
          >
            <Card className="group relative h-full overflow-hidden p-6 transition-colors hover:border-border-hover">
              <div
                className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-25"
                style={{ background: f.color }}
              />
              <div
                className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-background-elevated"
                style={{ color: f.color }}
              >
                <f.icon size={20} />
              </div>
              <h3 className="font-display text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.description}</p>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

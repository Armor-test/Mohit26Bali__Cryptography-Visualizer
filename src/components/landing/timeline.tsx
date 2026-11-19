"use client";

import { motion } from "framer-motion";

const stages = [
  { label: "Caesar", year: "~50 BC", color: "var(--accent-blue)" },
  { label: "Diffie-Hellman", year: "1976", color: "var(--accent-cyan)" },
  { label: "RSA", year: "1977", color: "var(--accent-green)" },
  { label: "Hashing", year: "1990s", color: "var(--accent-purple)" },
  { label: "TLS", year: "1999", color: "var(--accent-blue)" },
  { label: "AES", year: "2001", color: "var(--accent-green)" },
];

export function Timeline() {
  return (
    <section className="relative mx-auto max-w-5xl px-6 py-28">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="mb-20 text-center"
      >
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          A learning path through cryptographic history
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-muted">
          From a 2,000-year-old substitution cipher to the protocol
          encrypting this page right now.
        </p>
      </motion.div>

      <div className="relative">
        <div className="absolute left-0 right-0 top-6 h-px bg-border sm:top-7" />
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: "left" }}
          className="absolute left-0 top-6 h-px w-full bg-[linear-gradient(90deg,var(--accent-blue),var(--accent-cyan),var(--accent-green),var(--accent-purple),var(--accent-blue),var(--accent-green))] sm:top-7"
        />

        <div className="relative grid grid-cols-2 gap-y-14 sm:grid-cols-3 sm:gap-y-10 lg:grid-cols-6 lg:gap-y-0">
          {stages.map((stage, i) => (
            <motion.div
              key={stage.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.15 + 0.3 }}
              className="flex flex-col items-center text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ type: "spring", stiffness: 300, damping: 18, delay: i * 0.15 + 0.2 }}
                className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-2 bg-background text-sm font-semibold sm:h-15 sm:w-15"
                style={{ borderColor: stage.color, boxShadow: `0 0 24px -4px ${stage.color}` }}
              >
                {i + 1}
              </motion.div>
              <div className="mt-4 font-display text-base font-semibold">{stage.label}</div>
              <div className="mt-1 font-mono text-xs text-muted-foreground">{stage.year}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

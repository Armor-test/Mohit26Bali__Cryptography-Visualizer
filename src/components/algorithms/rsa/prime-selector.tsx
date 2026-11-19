"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { isPrime } from "@/lib/crypto/diffie-hellman";

function PrimeCard({ label, value, color, delay }: { label: string; value: number; color: string; delay: number }) {
  const prime = isPrime(value);
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className="flex flex-1 flex-col items-center gap-2 rounded-xl border p-6"
      style={{ borderColor: `${color}55` }}
    >
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="font-display text-4xl font-semibold" style={{ color }}>
        {value}
      </span>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: delay + 0.3 }}
        className="flex items-center gap-1 rounded-full bg-accent-green/10 px-2.5 py-1 text-[11px] text-accent-green"
      >
        <CheckCircle2 size={12} />
        {prime ? "prime" : "not prime"}
      </motion.div>
    </motion.div>
  );
}

export function PrimeSelector({ p, q }: { p: number; q: number }) {
  return (
    <div className="flex gap-4">
      <PrimeCard label="p" value={p} color="var(--accent-blue)" delay={0} />
      <PrimeCard label="q" value={q} color="var(--accent-purple)" delay={0.15} />
    </div>
  );
}

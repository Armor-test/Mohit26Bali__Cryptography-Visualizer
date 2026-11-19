"use client";

import { motion } from "framer-motion";

export function TokenSegments({
  headerB64,
  payloadB64,
  signatureB64,
}: {
  headerB64: string;
  payloadB64: string;
  signatureB64: string;
}) {
  const segments = [
    { text: headerB64, color: "var(--accent-cyan)", label: "header" },
    { text: payloadB64, color: "var(--accent-purple)", label: "payload" },
    { text: signatureB64, color: "var(--accent-blue)", label: "signature" },
  ];

  return (
    <div className="rounded-xl border border-border bg-background-elevated p-4">
      <div className="break-all font-mono text-xs leading-relaxed">
        {segments.map((seg, i) => (
          <motion.span
            key={seg.label}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            style={{ color: seg.color }}
          >
            {seg.text}
            {i < segments.length - 1 && <span className="text-muted-foreground">.</span>}
          </motion.span>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-muted-foreground">
        {segments.map((seg) => (
          <span key={seg.label} className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm" style={{ background: seg.color }} />
            {seg.label}
          </span>
        ))}
      </div>
    </div>
  );
}

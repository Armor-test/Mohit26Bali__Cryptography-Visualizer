"use client";

import { motion } from "framer-motion";

function HexRow({ label, digest, otherDigest, color }: {
  label: string;
  digest: string;
  otherDigest: string;
  color: string;
}) {
  return (
    <div>
      <div className="mb-1.5 text-[11px] font-medium text-muted-foreground">{label}</div>
      <div className="flex flex-wrap gap-[1px] break-all font-mono text-xs">
        {digest.split("").map((char, i) => {
          const changed = char !== otherDigest[i];
          return (
            <motion.span
              key={i}
              animate={{
                color: changed ? color : "var(--muted)",
                fontWeight: changed ? 700 : 400,
              }}
              className="rounded-[2px] px-[1px]"
              style={changed ? { background: `${color}22` } : undefined}
            >
              {char}
            </motion.span>
          );
        })}
      </div>
    </div>
  );
}

export function DigestDiff({ digestA, digestB }: { digestA: string; digestB: string }) {
  return (
    <div className="flex flex-col gap-4">
      <HexRow label="Input A →" digest={digestA} otherDigest={digestB} color="var(--accent-blue)" />
      <HexRow label="Input B →" digest={digestB} otherDigest={digestA} color="var(--accent-purple)" />
    </div>
  );
}

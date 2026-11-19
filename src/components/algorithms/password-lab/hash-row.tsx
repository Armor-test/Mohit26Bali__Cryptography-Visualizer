"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function HashRow({
  username,
  salt,
  hash,
  highlight,
  weak,
}: {
  username: string;
  salt?: string;
  hash: string;
  highlight?: boolean;
  weak?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      className={cn(
        "grid grid-cols-[100px_1fr] items-center gap-3 rounded-md border px-3 py-2 font-mono text-[11px] sm:grid-cols-[100px_100px_1fr]",
        highlight ? "border-accent-blue/50 bg-accent-blue/5" : "border-border bg-card"
      )}
    >
      <span className={cn("truncate", weak ? "text-red-400" : "text-foreground")}>{username}</span>
      {salt !== undefined && <span className="hidden truncate text-muted-foreground sm:inline">{salt}</span>}
      <span className="truncate text-muted">{hash}</span>
    </motion.div>
  );
}

"use client";

import { motion } from "framer-motion";

function colorizeLine(line: string) {
  // key: "value" | number | true/false/null | { | }
  const keyMatch = line.match(/^(\s*)"([^"]+)"(\s*:\s*)(.*)$/);
  if (!keyMatch) {
    return <span className="text-muted">{line}</span>;
  }
  const [, indent, key, colon, rest] = keyMatch;
  const trimmedRest = rest.replace(/,$/, "");
  const trailingComma = rest.endsWith(",");

  let valueColor = "text-foreground";
  if (/^".*"$/.test(trimmedRest)) valueColor = "text-accent-green";
  else if (/^-?\d/.test(trimmedRest)) valueColor = "text-accent-purple";
  else if (/^(true|false|null)$/.test(trimmedRest)) valueColor = "text-accent-blue";

  return (
    <span>
      {indent}
      <span className="text-accent-cyan">&quot;{key}&quot;</span>
      <span className="text-muted-foreground">{colon}</span>
      <span className={valueColor}>{trimmedRest}</span>
      {trailingComma && <span className="text-muted-foreground">,</span>}
    </span>
  );
}

export function JsonBlock({
  title,
  color,
  data,
}: {
  title: string;
  color: string;
  data: Record<string, unknown>;
}) {
  const lines = JSON.stringify(data, null, 2).split("\n");

  return (
    <div className="rounded-xl border border-border bg-background-elevated p-4">
      <div className="mb-2 text-xs font-semibold" style={{ color }}>
        {title}
      </div>
      <div className="font-mono text-xs leading-relaxed">
        {lines.map((line, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
          >
            {colorizeLine(line)}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CipherWheel } from "@/components/algorithms/caesar/cipher-wheel";
import { LetterStream } from "@/components/algorithms/caesar/letter-stream";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { caesarEncrypt } from "@/lib/crypto/caesar";

function CaesarSlot({
  label,
  color,
  defaultText,
  defaultShift,
}: {
  label: string;
  color: string;
  defaultText: string;
  defaultShift: number;
}) {
  const [text, setText] = useState(defaultText);
  const [shift, setShift] = useState(defaultShift);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const ciphertext = useMemo(() => caesarEncrypt(text, shift), [text, shift]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4 rounded-xl border border-border bg-background-elevated p-5"
    >
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full" style={{ background: color }} />
        <h3 className="font-display text-sm font-semibold" style={{ color }}>
          {label}
        </h3>
      </div>

      <Textarea value={text} onChange={(e) => setText(e.target.value.slice(0, 40))} rows={2} />

      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Shift</span>
          <span className="font-mono text-foreground">{shift}</span>
        </div>
        <Slider min={0} max={25} step={1} value={[shift]} onValueChange={([v]) => setShift(v)} />
      </div>

      <div className="flex justify-center py-2">
        <div style={{ transform: "scale(0.72)", transformOrigin: "center" }}>
          <CipherWheel shift={shift} highlightIndex={hoverIndex} />
        </div>
      </div>

      <LetterStream
        text={text}
        shift={shift}
        activeIndex={hoverIndex}
        onHover={setHoverIndex}
        stepIndex={null}
      />

      <div className="rounded-lg border border-border bg-card p-3">
        <div className="mb-1 text-[11px] font-medium text-muted-foreground">Ciphertext</div>
        <div className="break-all font-mono text-sm" style={{ color }}>
          {ciphertext || "—"}
        </div>
      </div>
    </motion.div>
  );
}

export function CaesarCompare() {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <CaesarSlot label="Run A" color="var(--accent-blue)" defaultText="Attack at dawn" defaultShift={3} />
      <CaesarSlot label="Run B" color="var(--accent-purple)" defaultText="Retreat at dusk" defaultShift={11} />
    </div>
  );
}

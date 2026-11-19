"use client";

import { motion } from "framer-motion";
import { InfoTerm } from "@/components/ui/info-term";

export function PaddingView({
  messageLen,
  paddedBytes,
  blockSize = 64,
  lengthFieldBytes = 8,
  littleEndian = false,
}: {
  messageLen: number;
  paddedBytes: Uint8Array;
  /** bytes per block: 64 for SHA-256 / SHA-1 / MD5, 128 for SHA-512 */
  blockSize?: number;
  /** size of the trailing length field: 8 bytes, or 16 for SHA-512 */
  lengthFieldBytes?: number;
  /** MD5 stores its length little-endian, the SHA family big-endian */
  littleEndian?: boolean;
}) {
  const blockCount = paddedBytes.length / blockSize;
  const oneBitOffset = messageLen; // index of the 0x80 byte
  const lengthFieldStart = paddedBytes.length - lengthFieldBytes;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-accent-blue" /> message
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-accent-cyan" />
          <InfoTerm
            color="var(--accent-cyan)"
            title="Why a 1-bit marker?"
            explanation="Without an unambiguous marker for where the real message ends, two different messages that only differ in trailing zero bytes (like 'hi' and 'hi' followed by a zero byte) would pad out to the exact same bit pattern and hash identically. The single 1-bit fixes that ambiguity."
          >
            1-bit marker
          </InfoTerm>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-border-hover" /> zero padding
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-accent-purple" />
          <InfoTerm
            color="var(--accent-purple)"
            title="Why encode the length?"
            explanation="Appending the original message's bit-length (not just padding to fill space) closes off a whole class of length-based collision tricks — two messages that pad to the same total size but started at different lengths will still diverge here, since their length fields differ."
          >
            length ({lengthFieldBytes * 8}-bit{littleEndian ? ", little-endian" : ""})
          </InfoTerm>
        </span>
      </div>

      {Array.from({ length: blockCount }).map((_, b) => {
        const start = b * blockSize;
        return (
          <motion.div
            key={b}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: b * 0.1 }}
            className="rounded-lg border border-border bg-card p-3"
          >
            <div className="mb-2 text-[11px] font-medium text-muted-foreground">
              Block {b} · {blockSize * 8} bits
            </div>
            <div className="flex flex-wrap gap-[2px]">
              {Array.from({ length: blockSize }).map((_, i) => {
                const idx = start + i;
                let color = "bg-border-hover";
                if (idx < oneBitOffset) color = "bg-accent-blue";
                else if (idx === oneBitOffset) color = "bg-accent-cyan";
                else if (idx >= lengthFieldStart) color = "bg-accent-purple";
                return (
                  <motion.span
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: b * 0.1 + i * 0.004 }}
                    className={`h-3 w-3 rounded-[2px] ${color}`}
                    title={`byte ${idx}: 0x${paddedBytes[idx].toString(16).padStart(2, "0")}`}
                  />
                );
              })}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

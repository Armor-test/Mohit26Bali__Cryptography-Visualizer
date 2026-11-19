import { ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * CryptoLab teaches how cryptography works; it is not a security library. The numbers are tiny, RSA is textbook RSA,
 * and MD5/SHA-1 are shown for comparison only - so visitors are told plainly not to reuse any of it.
 */
export function EducationalNotice({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div
      role="note"
      className={cn(
        "flex gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 text-muted-foreground",
        compact ? "p-2.5 text-[11px] leading-snug" : "p-4 text-sm leading-relaxed",
        className
      )}
    >
      <ShieldAlert size={compact ? 14 : 18} className="mt-0.5 shrink-0 text-amber-400" aria-hidden="true" />
      <p>
        <strong className="font-medium text-foreground">For learning only.</strong> These implementations are simplified
        on purpose (tiny numbers, textbook RSA, MD5/SHA-1 shown for comparison). Never use them to protect real data - use
        audited libraries such as WebCrypto or libsodium.
      </p>
    </div>
  );
}

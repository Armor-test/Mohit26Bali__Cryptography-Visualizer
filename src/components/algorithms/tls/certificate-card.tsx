"use client";

import { motion } from "framer-motion";
import { Check, FileText, X } from "lucide-react";
import type { TLSHandshake } from "@/lib/crypto/tls";
import { cn } from "@/lib/utils";

export function CertificateCard({ handshake }: { handshake: TLSHandshake }) {
  const { certificate, certValid, ca } = handshake;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, rotateX: -8 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      className={cn(
        "mx-auto max-w-sm rounded-xl border-2 p-5",
        certValid ? "border-accent-green/50 bg-accent-green/5" : "border-red-500/50 bg-red-500/5"
      )}
    >
      <div className="mb-3 flex items-center gap-2">
        <FileText size={16} className={certValid ? "text-accent-green" : "text-red-400"} />
        <span className="font-display text-sm font-semibold">TLS Certificate</span>
      </div>
      <div className="flex flex-col gap-1.5 font-mono text-[11px]">
        <div className="flex justify-between">
          <span className="text-muted-foreground">subject</span>
          <span className={certificate.subject !== "cryptolab.example" ? "text-red-400" : "text-foreground"}>
            {certificate.subject}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">issuer</span>
          <span className="text-foreground">{certificate.issuer}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">bound DH key</span>
          <span className="text-foreground">{certificate.serverDHPublic}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">signature</span>
          <span className="text-accent-purple">{certificate.signResult.signature}</span>
        </div>
      </div>

      <div className="mt-4 border-t border-border pt-3 text-[11px]">
        <div className="mb-1 flex justify-between text-muted-foreground">
          <span>expected hash</span>
          <span className="text-foreground">{handshake.certRecomputedHashNum}</span>
        </div>
        <div className="mb-2 flex justify-between text-muted-foreground">
          <span>sig^{ca.e} mod {ca.n}</span>
          <span className={certValid ? "text-accent-green" : "text-red-400"}>
            {handshake.certRecoveredFromSignature}
          </span>
        </div>
        <div
          className={cn(
            "flex items-center gap-1.5 font-medium",
            certValid ? "text-accent-green" : "text-red-400"
          )}
        >
          {certValid ? <Check size={13} /> : <X size={13} />}
          {certValid
            ? "Signed by a trusted CA — server identity confirmed"
            : "Signature does not match — do not trust this server"}
        </div>
      </div>
    </motion.div>
  );
}

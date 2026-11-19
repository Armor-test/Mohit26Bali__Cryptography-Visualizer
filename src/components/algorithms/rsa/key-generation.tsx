"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import type { RSAKeyPair } from "@/lib/crypto/rsa";
import { InfoTerm } from "@/components/ui/info-term";

function Step({
  label,
  expr,
  value,
  delay,
}: {
  label: string;
  expr: string;
  value: ReactNode;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5 font-mono text-xs"
    >
      <span className="text-muted-foreground">{label}</span>
      <span>
        <span className="text-muted">{expr}</span> <span className="font-semibold">= {value}</span>
      </span>
    </motion.div>
  );
}

export function KeyGenerationSteps({ keys }: { keys: RSAKeyPair }) {
  const blue = "var(--accent-blue)";
  const purple = "var(--accent-purple)";
  const green = "var(--accent-green)";

  return (
    <div className="flex flex-col gap-2">
      <Step
        label="modulus"
        expr={`n = p × q = ${keys.p} × ${keys.q}`}
        delay={0}
        value={
          <InfoTerm
            color={blue}
            title="Why multiply p and q?"
            explanation="n becomes the shared modulus for both keys. Its size determines the key strength — anyone who could factor n back into p and q could derive the private key. With small demo primes this takes microseconds; with 300-digit primes it's considered infeasible with current computers."
          >
            <span style={{ color: blue }}>{keys.n}</span>
          </InfoTerm>
        }
      />
      <Step
        label="Euler's totient"
        expr={`φ(n) = (p−1)(q−1) = ${keys.p - 1} × ${keys.q - 1}`}
        delay={0.1}
        value={
          <InfoTerm
            color={purple}
            title="Why φ(n)?"
            explanation="φ(n) counts how many numbers below n share no common factor with n. It defines the 'size' of the mathematical group that e and d operate in — e and d are chosen to be inverses of each other specifically within this group, which is what makes encryption and decryption undo each other."
          >
            <span style={{ color: purple }}>{keys.phi}</span>
          </InfoTerm>
        }
      />
      <Step
        label="public exponent"
        expr="e chosen so gcd(e, φ(n)) = 1"
        delay={0.2}
        value={
          <InfoTerm
            color={green}
            title={`Why e = ${keys.e}?`}
            explanation={`e must share no common factor with φ(n) = ${keys.phi}, or it wouldn't have an inverse mod φ(n) — and encryption couldn't be reversed. Real-world RSA almost always uses 65537 (a Fermat prime that's fast to compute with); this demo prefers the smallest valid classic exponent so the arithmetic stays easy to follow by hand.`}
          >
            <span style={{ color: green }}>{keys.e}</span>
          </InfoTerm>
        }
      />
      <Step
        label="private exponent"
        expr="d = e⁻¹ mod φ(n)"
        delay={0.3}
        value={
          <InfoTerm
            color={green}
            title={`Why d = ${keys.d}?`}
            explanation={`d is the number that undoes e's effect: (m^e)^d mod n = m for any message m. It's found with the extended Euclidean algorithm below, and it only exists because e and φ(n) share no common factor. Without knowing p and q (and therefore φ(n)), computing d from e and n alone requires factoring n.`}
          >
            <span style={{ color: green }}>{keys.d}</span>
          </InfoTerm>
        }
      />

      {keys.euclidSteps.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-2 rounded-lg border border-border bg-background-elevated p-3"
        >
          <div className="mb-2 text-[11px] font-medium text-muted-foreground">
            Extended Euclidean algorithm (finding d)
          </div>
          <div className="flex flex-col gap-1 font-mono text-[11px] text-muted">
            {keys.euclidSteps.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.45 + i * 0.08 }}
              >
                {s.a} = {s.quotient} × {s.b} + {s.remainder}
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

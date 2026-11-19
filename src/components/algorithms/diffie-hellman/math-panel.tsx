"use client";

import { motion } from "framer-motion";
import type { DHResult } from "@/lib/crypto/diffie-hellman";
import type { DHStage } from "./network-diagram";
import { InfoTerm } from "@/components/ui/info-term";

function Row({
  label,
  expr,
  value,
  color,
  title,
  explanation,
}: {
  label: string;
  expr: string;
  value: number;
  color: string;
  title?: string;
  explanation?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 font-mono text-xs"
    >
      <span className="text-muted-foreground">{label}</span>
      <span>
        <span className="text-muted">{expr}</span>{" "}
        <span className="font-semibold">
          ={" "}
          {explanation ? (
            <InfoTerm color={color} title={title} explanation={explanation}>
              <span style={{ color }}>{value}</span>
            </InfoTerm>
          ) : (
            <span style={{ color }}>{value}</span>
          )}
        </span>
      </span>
    </motion.div>
  );
}

export function MathPanel({ result, stage }: { result: DHResult; stage: DHStage }) {
  const blue = "var(--accent-blue)";
  const purple = "var(--accent-purple)";

  return (
    <div className="flex flex-col gap-2">
      <Row
        label="public modulus"
        expr="p"
        value={result.p}
        color="var(--foreground)"
        title="Why does p matter?"
        explanation="p is a public prime that defines the finite group all the arithmetic happens in. It can be shared openly — security doesn't come from hiding p or g, it comes from the difficulty of reversing modular exponentiation (the discrete logarithm problem) once p is large."
      />
      <Row
        label="generator"
        expr="g"
        value={result.g}
        color="var(--foreground)"
        title="Why does g matter?"
        explanation="g (the generator, or 'primitive root') is a number that, raised to different powers mod p, cycles through many different values before repeating. A good g maximizes how many possible public keys exist, which is what makes guessing a private key from a public key hard."
      />

      {stage !== "params" && (
        <>
          <Row label="Alice's private key" expr="a" value={result.privateA} color={blue} />
          <Row label="Bob's private key" expr="b" value={result.privateB} color={purple} />
        </>
      )}

      {(stage === "exchange" || stage === "secret") && (
        <>
          <Row
            label="Alice's public key"
            expr={`g^a mod p = ${result.g}^${result.privateA} mod ${result.p}`}
            value={result.publicA}
            color={blue}
            title="Safe to send in the open?"
            explanation="Yes — this is exactly what gets sent over the public channel. Recovering Alice's private key a from this public value would mean solving the discrete logarithm problem, which is computationally hard once p is large."
          />
          <Row
            label="Bob's public key"
            expr={`g^b mod p = ${result.g}^${result.privateB} mod ${result.p}`}
            value={result.publicB}
            color={purple}
          />
        </>
      )}

      {stage === "secret" && (
        <>
          <Row
            label="Alice computes"
            expr={`B^a mod p = ${result.publicB}^${result.privateA} mod ${result.p}`}
            value={result.sharedA}
            color={blue}
            title="Why does this match Bob's result?"
            explanation={`Alice computes (g^b)^a mod p, and Bob computes (g^a)^b mod p. Since (g^b)^a = g^(ab) = (g^a)^b, modular exponentiation is commutative in the exponent — both sides land on g^${result.privateA * result.privateB} mod ${result.p} without ever exchanging a or b directly.`}
          />
          <Row
            label="Bob computes"
            expr={`A^b mod p = ${result.publicA}^${result.privateB} mod ${result.p}`}
            value={result.sharedB}
            color={purple}
          />
        </>
      )}
    </div>
  );
}

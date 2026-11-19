import { secureRandomInt } from "./random";

// Real modular exponentiation via BigInt — small demo-sized primes so the
// animation stays legible, but the math itself is exactly what real DH does.

export interface DHPreset {
  label: string;
  p: number;
  g: number;
}

export const DH_PRESETS: DHPreset[] = [
  { label: "Small (p=23, g=5)", p: 23, g: 5 },
  { label: "Medium (p=97, g=5)", p: 97, g: 5 },
  { label: "Larger (p=467, g=2)", p: 467, g: 2 },
];

export function modPow(base: number, exponent: number, modulus: number): number {
  if (modulus === 1) return 0;
  let result = 1n;
  let b = BigInt(base) % BigInt(modulus);
  let e = BigInt(exponent);
  const m = BigInt(modulus);
  while (e > 0n) {
    if (e & 1n) result = (result * b) % m;
    e >>= 1n;
    b = (b * b) % m;
  }
  return Number(result);
}

export function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}

export interface DHResult {
  p: number;
  g: number;
  privateA: number;
  privateB: number;
  publicA: number; // g^a mod p
  publicB: number; // g^b mod p
  sharedA: number; // B^a mod p
  sharedB: number; // A^b mod p
  match: boolean;
}

export function computeDH(p: number, g: number, privateA: number, privateB: number): DHResult {
  const publicA = modPow(g, privateA, p);
  const publicB = modPow(g, privateB, p);
  const sharedA = modPow(publicB, privateA, p);
  const sharedB = modPow(publicA, privateB, p);
  return { p, g, privateA, privateB, publicA, publicB, sharedA, sharedB, match: sharedA === sharedB };
}

export function randomPrivateKey(p: number): number {
  return 2 + secureRandomInt(p - 3); // 2 .. p-2
}

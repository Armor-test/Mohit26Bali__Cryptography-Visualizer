import { modPow, isPrime } from "./diffie-hellman";

export interface RSAPreset {
  label: string;
  p: number;
  q: number;
}

// n = p*q must exceed 255 so a full ASCII character fits in one block.
export const RSA_PRESETS: RSAPreset[] = [
  { label: "Classic textbook (p=61, q=53)", p: 61, q: 53 },
  { label: "Small (p=17, q=23)", p: 17, q: 23 },
  { label: "Compact (p=13, q=19)", p: 13, q: 19 },
];

export function gcd(a: number, b: number): number {
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}

export interface EuclidStep {
  a: number;
  b: number;
  quotient: number;
  remainder: number;
}

// Extended Euclidean algorithm, returning both gcd(a,b) and the step trace
// used to find the modular inverse.
export function extendedGcd(a: number, b: number): { gcd: number; x: number; y: number; steps: EuclidStep[] } {
  const steps: EuclidStep[] = [];
  let [oldR, r] = [a, b];
  let [oldS, s] = [1, 0];
  let [oldT, t] = [0, 1];

  while (r !== 0) {
    const quotient = Math.floor(oldR / r);
    steps.push({ a: oldR, b: r, quotient, remainder: oldR - quotient * r });
    [oldR, r] = [r, oldR - quotient * r];
    [oldS, s] = [s, oldS - quotient * s];
    [oldT, t] = [t, oldT - quotient * t];
  }

  return { gcd: oldR, x: oldS, y: oldT, steps };
}

export function modInverse(e: number, phi: number): number {
  const { gcd: g, x } = extendedGcd(e, phi);
  if (g !== 1) throw new Error(`${e} has no inverse mod ${phi}`);
  return ((x % phi) + phi) % phi;
}

export function pickPublicExponent(phi: number): number {
  // Prefer small, well-known exponents (17 is the classic textbook choice
  // for the p=61/q=53 example) before falling back to larger Fermat primes.
  const candidates = [17, 65537, 257, 5, 3];
  for (const e of candidates) {
    if (e < phi && gcd(e, phi) === 1) return e;
  }
  for (let e = 2; e < phi; e++) {
    if (gcd(e, phi) === 1) return e;
  }
  return 2;
}

export interface RSAKeyPair {
  p: number;
  q: number;
  n: number;
  phi: number;
  e: number;
  d: number;
  euclidSteps: EuclidStep[];
}

export function generateRSAKeys(p: number, q: number): RSAKeyPair {
  if (!isPrime(p) || !isPrime(q)) {
    throw new Error("p and q must both be prime");
  }
  if (p === q) {
    // n = p^2 would be trivially factored with a square root, and any message that is a multiple of p fails to round-trip
    throw new Error("p and q must be two different primes");
  }
  const n = p * q;
  const phi = (p - 1) * (q - 1);
  const e = pickPublicExponent(phi);
  const { steps } = extendedGcd(e, phi);
  const d = modInverse(e, phi);
  return { p, q, n, phi, e, d, euclidSteps: steps };
}

export function rsaEncryptChar(charCode: number, e: number, n: number): number {
  return modPow(charCode, e, n);
}

export function rsaDecryptChar(cipher: number, d: number, n: number): number {
  return modPow(cipher, d, n);
}

export interface RSACharBlock {
  char: string;
  code: number;
  cipher: number;
  decrypted: number;
  decryptedChar: string;
  /** false when the character's code is >= n: it cannot fit in one block, so it will NOT decrypt correctly */
  fits: boolean;
}

export function rsaEncryptText(text: string, keys: RSAKeyPair): RSACharBlock[] {
  return Array.from(text).map((char) => {
    const code = char.charCodeAt(0);
    const cipher = rsaEncryptChar(code, keys.e, keys.n);
    const decrypted = rsaDecryptChar(cipher, keys.d, keys.n);
    return { char, code, cipher, decrypted, decryptedChar: String.fromCharCode(decrypted), fits: code < keys.n };
  });
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function normalizeShift(shift: number): number {
  return ((shift % 26) + 26) % 26;
}

// Only the 26 English letters (A-Z, a-z) are shifted. toUpperCase() must NOT be used to decide that: JavaScript maps
// characters like "ı" (dotless i), "ſ" (long s) and "ß" ("SS") onto A-Z, which turned unrelated letters into other
// letters and broke the encrypt/decrypt round trip.
function letterIndex(char: string): number {
  const code = char.length === 1 ? char.charCodeAt(0) : -1;
  if (code >= 65 && code <= 90) return code - 65; // A-Z
  if (code >= 97 && code <= 122) return code - 97; // a-z
  return -1;
}

export function shiftChar(char: string, shift: number): string {
  const index = letterIndex(char);
  if (index === -1) return char;
  const shifted = ALPHABET[normalizeShift(index + shift)];
  return char.charCodeAt(0) >= 97 ? shifted.toLowerCase() : shifted;
}

export function caesarEncrypt(text: string, shift: number): string {
  return text
    .split("")
    .map((c) => shiftChar(c, shift))
    .join("");
}

export function caesarDecrypt(text: string, shift: number): string {
  return caesarEncrypt(text, -shift);
}

export interface LetterStep {
  char: string;
  originalIndex: number;
  shiftedIndex: number;
  isLetter: boolean;
}

export function buildLetterSteps(text: string, shift: number): LetterStep[] {
  return text.split("").map((char) => {
    const originalIndex = letterIndex(char);
    const isLetter = originalIndex !== -1;
    return {
      char,
      originalIndex: isLetter ? originalIndex : -1,
      shiftedIndex: isLetter ? normalizeShift(originalIndex + shift) : -1,
      isLetter,
    };
  });
}

export const ENGLISH_FREQUENCIES: Record<string, number> = {
  A: 8.2, B: 1.5, C: 2.8, D: 4.3, E: 12.7, F: 2.2, G: 2.0, H: 6.1, I: 7.0,
  J: 0.15, K: 0.77, L: 4.0, M: 2.4, N: 6.7, O: 7.5, P: 1.9, Q: 0.095, R: 6.0,
  S: 6.3, T: 9.1, U: 2.8, V: 0.98, W: 2.4, X: 0.15, Y: 2.0, Z: 0.074,
};

export function letterFrequencies(text: string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const letter of ALPHABET) counts[letter] = 0;
  let total = 0;
  for (let i = 0; i < text.length; i++) {
    const index = letterIndex(text[i]);
    if (index !== -1) {
      counts[ALPHABET[index]]++;
      total++;
    }
  }
  const freq: Record<string, number> = {};
  for (const letter of ALPHABET) {
    freq[letter] = total > 0 ? (counts[letter] / total) * 100 : 0;
  }
  return freq;
}

export interface BruteForceAttempt {
  shift: number;
  text: string;
  score: number;
}

function chiSquaredScore(text: string): number {
  const freq = letterFrequencies(text);
  let score = 0;
  for (const letter of ALPHABET) {
    const observed = freq[letter];
    const expected = ENGLISH_FREQUENCIES[letter];
    score += Math.pow(observed - expected, 2) / expected;
  }
  return score;
}

export function bruteForceAll(cipherText: string): BruteForceAttempt[] {
  const attempts: BruteForceAttempt[] = [];
  for (let shift = 0; shift < 26; shift++) {
    const text = caesarDecrypt(cipherText, shift);
    attempts.push({ shift, text, score: chiSquaredScore(text) });
  }
  return attempts.sort((a, b) => a.score - b.score);
}

export { ALPHABET };

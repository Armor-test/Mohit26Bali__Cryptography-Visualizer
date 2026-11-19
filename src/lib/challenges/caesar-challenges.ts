import { caesarEncrypt, caesarDecrypt } from "@/lib/crypto/caesar";

const PHRASES = [
  "the quick brown fox",
  "attack at dawn",
  "meet me at midnight",
  "knowledge is power",
  "the enemy is listening",
  "send reinforcements now",
  "trust no one",
  "the code is broken",
  "silence is golden",
  "the treasure is buried",
  "watch the northern gate",
  "the password has changed",
];

function randomInt(max: number) {
  return Math.floor(Math.random() * max);
}

export interface CrackChallenge {
  ciphertext: string;
  correctShift: number;
  plaintext: string;
}

export function generateCrackChallenge(): CrackChallenge {
  const plaintext = PHRASES[randomInt(PHRASES.length)];
  const correctShift = 1 + randomInt(25);
  const ciphertext = caesarEncrypt(plaintext, correctShift);
  return { ciphertext, correctShift, plaintext };
}

export interface FrequencyChallenge {
  ciphertext: string;
  options: string[];
  correctIndex: number;
}

export function generateFrequencyChallenge(): FrequencyChallenge {
  const plaintext = PHRASES[randomInt(PHRASES.length)];
  const correctShift = 1 + randomInt(25);
  const ciphertext = caesarEncrypt(plaintext, correctShift);

  const wrongShifts = new Set<number>();
  while (wrongShifts.size < 2) {
    const s = randomInt(26);
    if (s !== correctShift) wrongShifts.add(s);
  }

  const candidates = [correctShift, ...wrongShifts].map((shift) => caesarDecrypt(ciphertext, shift));
  // Shuffle
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  return {
    ciphertext,
    options: candidates,
    correctIndex: candidates.indexOf(plaintext),
  };
}

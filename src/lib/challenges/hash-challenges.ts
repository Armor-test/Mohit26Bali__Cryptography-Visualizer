import { sha256Trace } from "@/lib/crypto/sha256";

const WORDS = [
  "password", "Password", "sunshine", "midnight", "elephant",
  "keyboard", "mountain", "starlight", "whisper", "gravity",
  "horizon", "velocity", "cascade", "obsidian", "tundra",
];

function randomInt(max: number) {
  return Math.floor(Math.random() * max);
}

function nearbyVariant(word: string, used: Set<string>): string {
  for (let attempt = 0; attempt < 20; attempt++) {
    const strategy = randomInt(3);
    let variant = word;
    if (strategy === 0) {
      // toggle case of one letter
      const i = randomInt(word.length);
      const ch = word[i];
      variant =
        word.slice(0, i) +
        (ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()) +
        word.slice(i + 1);
    } else if (strategy === 1) {
      variant = word + " ";
    } else {
      variant = word.slice(0, -1) + (word.at(-1) === "e" ? "a" : "e");
    }
    if (variant !== word && !used.has(variant)) return variant;
  }
  // Last resort: keep adding a character until the variant is new (so a decoy can never repeat another option).
  let fallback = word + "_";
  while (used.has(fallback)) fallback += "_";
  return fallback;
}

export interface HashMatchChallenge {
  digest: string;
  options: string[];
  correctIndex: number;
}

export function generateHashMatchChallenge(): HashMatchChallenge {
  const answer = WORDS[randomInt(WORDS.length)];
  const digest = sha256Trace(answer).digest;

  // Each decoy is recorded as used BEFORE the next one is made. (Both used to be generated first, so the two decoys
  // could be the same string - the quiz then showed two identical options.)
  const used = new Set([answer]);
  const decoys: string[] = [];
  for (let i = 0; i < 2; i++) {
    const decoy = nearbyVariant(answer, used);
    used.add(decoy);
    decoys.push(decoy);
  }

  const options = [answer, ...decoys];
  for (let i = options.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [options[i], options[j]] = [options[j], options[i]];
  }

  return { digest, options, correctIndex: options.indexOf(answer) };
}

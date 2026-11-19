import { generateRSAKeys, rsaEncryptChar, type RSAKeyPair } from "@/lib/crypto/rsa";
import { RSA_PRESETS } from "@/lib/crypto/rsa";

function randomInt(max: number) {
  return Math.floor(Math.random() * max);
}

export interface RSAPredictChallenge {
  keys: RSAKeyPair;
  char: string;
  code: number;
  correctCipher: number;
  options: number[];
  correctIndex: number;
}

export function generateRSAPredictChallenge(): RSAPredictChallenge {
  const preset = RSA_PRESETS[randomInt(RSA_PRESETS.length)];
  const keys = generateRSAKeys(preset.p, preset.q);
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const char = letters[randomInt(letters.length)];
  const code = char.charCodeAt(0);
  const correctCipher = rsaEncryptChar(code, keys.e, keys.n);

  const distractors = new Set<number>();
  while (distractors.size < 2) {
    // Plausible wrong answers: off-by-a-bit modular values, not just random noise.
    const strategy = randomInt(3);
    let wrong: number;
    if (strategy === 0) wrong = (correctCipher + 1) % keys.n;
    else if (strategy === 1) wrong = (correctCipher + keys.n - 1) % keys.n;
    else wrong = rsaEncryptChar(code + 1, keys.e, keys.n);
    if (wrong !== correctCipher) distractors.add(wrong);
  }

  const options = [correctCipher, ...distractors];
  for (let i = options.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [options[i], options[j]] = [options[j], options[i]];
  }

  return {
    keys,
    char,
    code,
    correctCipher,
    options,
    correctIndex: options.indexOf(correctCipher),
  };
}

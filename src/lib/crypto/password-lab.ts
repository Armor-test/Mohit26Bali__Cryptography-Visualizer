import { sha256Trace } from "./sha256";

// A short, real list of the most common leaked passwords (from public
// breach-analysis lists like "rockyou top 100") — small enough to hash
// instantly in the browser, but real enough that the crack demo is honest.
export const COMMON_PASSWORDS = [
  "123456", "password", "12345678", "qwerty", "123456789", "12345",
  "1234", "111111", "1234567", "dragon", "123123", "baseball",
  "abc123", "football", "monkey", "letmein", "shadow", "master",
  "666666", "qwertyuiop", "123321", "mustang", "1234567890", "michael",
  "654321", "superman", "1qaz2wsx", "7777777", "121212", "000000",
];

export function sha256Hex(text: string): string {
  return sha256Trace(text).digest;
}

export function generateSaltHex(bytes = 8): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr).map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Textbook "prepend salt" scheme: hash = SHA256(salt || password). Real
// systems use a KDF (see pbkdf2Hex below) rather than a single fast hash
// even when salted — this stage exists purely to isolate what salting
// alone does and doesn't fix.
export function saltedHashHex(password: string, saltHex: string): string {
  return sha256Hex(saltHex + password);
}

export interface PBKDF2Result {
  hex: string;
  elapsedMs: number;
}

// Real PBKDF2-HMAC-SHA256 via the browser's native WebCrypto implementation
// — genuinely iterated key derivation, not a simulated delay. Timing is
// measured with performance.now() around the actual await.
export async function pbkdf2Hex(password: string, saltHex: string, iterations: number): Promise<PBKDF2Result> {
  if (!/^([0-9a-fA-F]{2})+$/.test(saltHex)) throw new Error("The salt must be a non-empty hex string");
  if (!Number.isInteger(iterations) || iterations < 1) throw new Error("The iteration count must be a whole number of at least 1");
  const start = performance.now();
  const saltBytes = new Uint8Array(saltHex.match(/.{2}/g)!.map((b) => parseInt(b, 16)));
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: saltBytes, iterations, hash: "SHA-256" },
    keyMaterial,
    256
  );
  const elapsedMs = performance.now() - start;
  const hex = Array.from(new Uint8Array(bits))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return { hex, elapsedMs };
}

export interface RainbowTable {
  // hash -> original password, built from the common-password list
  table: Map<string, string>;
}

export function buildRainbowTable(): RainbowTable {
  const table = new Map<string, string>();
  for (const pw of COMMON_PASSWORDS) {
    table.set(sha256Hex(pw), pw);
  }
  return { table };
}

export function crackUnsalted(hashHex: string, rainbow: RainbowTable): string | null {
  return rainbow.table.get(hashHex) ?? null;
}

// A salted hash defeats the *precomputed* rainbow table (the attacker's
// table was built without knowledge of this salt), but a small dictionary
// can still be tried live by re-hashing each candidate with the known
// salt. This function represents that "redo the work per salt" attack —
// the number of hash operations it costs is the entire point.
export function crackSalted(saltedHash: string, saltHex: string, dictionary: string[]): { found: string | null; attempts: number } {
  let attempts = 0;
  for (const pw of dictionary) {
    attempts++;
    if (saltedHashHex(pw, saltHex) === saltedHash) {
      return { found: pw, attempts };
    }
  }
  return { found: null, attempts };
}

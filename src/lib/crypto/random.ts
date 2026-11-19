// Randomness for keys, IVs, salts and nonces comes from the browser's cryptographically secure generator
// (crypto.getRandomValues), never from the ordinary pseudo-random function (it is predictable), and a cryptography teaching tool
// should model the correct habit even though the numbers here are tiny.

/** Uniformly random integer in [0, maxExclusive), without modulo bias (rejection sampling). */
export function secureRandomInt(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive < 1 || maxExclusive > 2 ** 32) {
    throw new RangeError("maxExclusive must be an integer between 1 and 2^32");
  }
  if (maxExclusive === 1) return 0;
  const range = 2 ** 32;
  const limit = range - (range % maxExclusive); // values at or above this would favour small results
  const buffer = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buffer);
    if (buffer[0] < limit) return buffer[0] % maxExclusive;
  }
}

/** `count` random bytes as plain numbers 0-255. */
export function secureRandomBytes(count: number): number[] {
  const bytes = new Uint8Array(count);
  crypto.getRandomValues(bytes);
  return Array.from(bytes);
}

export interface ByteDiff {
  index: number;
  a: number;
  b: number;
  changedBits: number; // 0-8
}

export interface AvalancheDiff {
  bytes: ByteDiff[];
  totalBits: number;
  changedBits: number;
  percentage: number;
}

export function diffDigests(a: Uint8Array, b: Uint8Array): AvalancheDiff {
  const len = Math.max(a.length, b.length);
  const bytes: ByteDiff[] = [];
  let changedBits = 0;

  for (let i = 0; i < len; i++) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    const xor = av ^ bv;
    let bits = 0;
    for (let bit = 0; bit < 8; bit++) {
      if ((xor >> bit) & 1) bits++;
    }
    changedBits += bits;
    bytes.push({ index: i, a: av, b: bv, changedBits: bits });
  }

  const totalBits = len * 8;
  return {
    bytes,
    totalBits,
    changedBits,
    percentage: totalBits > 0 ? (changedBits / totalBits) * 100 : 0,
  };
}

export function byteToBits(byte: number): number[] {
  return Array.from({ length: 8 }, (_, i) => (byte >> (7 - i)) & 1);
}

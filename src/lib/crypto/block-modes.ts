import { aesEncryptBlock } from "./aes";
import { secureRandomBytes } from "./random";

// Two 1-bit bitmaps used to demonstrate why ECB leaks structure. Every "1"
// tile becomes an identical 16-byte all-0xFF plaintext block, and every "0"
// tile becomes an identical all-0x00 block — maximizing the number of
// duplicate plaintext blocks, exactly the condition ECB fails on.
export const PATTERNS: Record<string, number[][]> = {
  padlock: [
    [0, 0, 1, 1, 1, 1, 1, 1, 0, 0],
    [0, 1, 1, 0, 0, 0, 0, 1, 1, 0],
    [0, 1, 1, 0, 0, 0, 0, 1, 1, 0],
    [0, 1, 1, 0, 0, 0, 0, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 0, 0, 1, 1, 1, 1],
    [1, 1, 1, 0, 0, 0, 0, 1, 1, 1],
    [1, 1, 1, 1, 0, 0, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ],
  heart: [
    [0, 1, 1, 0, 0, 0, 0, 1, 1, 0],
    [1, 1, 1, 1, 0, 0, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
    [0, 0, 1, 1, 1, 1, 1, 1, 0, 0],
    [0, 0, 0, 1, 1, 1, 1, 0, 0, 0],
    [0, 0, 0, 0, 1, 1, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  ],
};

export function bitmapToBlocks(bitmap: number[][]): number[][] {
  return bitmap.flat().map((v) => new Array(16).fill(v ? 0xff : 0x00));
}

export function encryptECB(blocks: number[][], key: number[]): number[][] {
  return blocks.map((b) => aesEncryptBlock(b, key));
}

export function encryptCBC(blocks: number[][], key: number[], iv: number[]): number[][] {
  const out: number[][] = [];
  let prevCipher = iv;
  for (const block of blocks) {
    const xored = block.map((b, i) => b ^ prevCipher[i]);
    const cipher = aesEncryptBlock(xored, key);
    out.push(cipher);
    prevCipher = cipher;
  }
  return out;
}

export function randomBytes16(): number[] {
  return secureRandomBytes(16);
}

// Derives a display color from a ciphertext block's bytes — purely visual,
// not part of the algorithm. Using bytes directly (rather than a hash) is
// what makes duplicate ECB blocks render as visibly identical colors.
export function blockToColor(block: number[]): string {
  const [r, g, b] = block;
  return `rgb(${r}, ${g}, ${b})`;
}

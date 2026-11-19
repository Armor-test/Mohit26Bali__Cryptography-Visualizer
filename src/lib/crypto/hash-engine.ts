import { sha256Trace, utf8Encode, type Sha256Trace } from "./sha256";
import { md5 } from "./md5";

export type HashAlgorithm = "SHA-256" | "SHA-512" | "SHA-1" | "MD5";

export const HASH_ALGORITHMS: { id: HashAlgorithm; blockBits: number; outputBits: number }[] = [
  { id: "SHA-256", blockBits: 512, outputBits: 256 },
  { id: "SHA-512", blockBits: 1024, outputBits: 512 },
  { id: "SHA-1", blockBits: 512, outputBits: 160 },
  { id: "MD5", blockBits: 512, outputBits: 128 },
];

/**
 * How each algorithm pads a message before hashing (what the Hash Playground's "padding" step shows):
 * SHA-256 and SHA-1 use 64-byte blocks and a big-endian 64-bit length; MD5 uses 64-byte blocks but stores its length
 * LITTLE-endian; SHA-512 uses 128-byte blocks and a 128-bit length.
 */
export const HASH_PADDING: Record<HashAlgorithm, { blockBytes: number; lengthBytes: number; littleEndian: boolean }> = {
  "SHA-256": { blockBytes: 64, lengthBytes: 8, littleEndian: false },
  "SHA-1": { blockBytes: 64, lengthBytes: 8, littleEndian: false },
  MD5: { blockBytes: 64, lengthBytes: 8, littleEndian: true },
  "SHA-512": { blockBytes: 128, lengthBytes: 16, littleEndian: false },
};

/** The padded message exactly as `algorithm` builds it: message, 0x80, zeros, then the message length in bits. */
export function padMessageFor(algorithm: HashAlgorithm, bytes: Uint8Array): Uint8Array {
  const { blockBytes, lengthBytes, littleEndian } = HASH_PADDING[algorithm];
  let padLen = bytes.length + 1;
  while (padLen % blockBytes !== blockBytes - lengthBytes) padLen++;
  const out = new Uint8Array(padLen + lengthBytes);
  out.set(bytes);
  out[bytes.length] = 0x80;
  const view = new DataView(out.buffer);
  const bits = BigInt(bytes.length) * 8n;
  if (lengthBytes === 16) {
    view.setBigUint64(padLen, 0n, false); // high 64 bits of the 128-bit length
    view.setBigUint64(padLen + 8, bits, false);
  } else {
    view.setBigUint64(padLen, bits, littleEndian);
  }
  return out;
}

export interface HashResult {
  algorithm: HashAlgorithm;
  digest: string;
  messageBytes: Uint8Array;
  paddedBytes: Uint8Array;
  trace: Sha256Trace | null; // full round trace only available for SHA-256
}

export async function computeHash(text: string, algorithm: HashAlgorithm): Promise<HashResult> {
  const messageBytes = utf8Encode(text);

  if (algorithm === "SHA-256") {
    const trace = sha256Trace(text);
    return {
      algorithm,
      digest: trace.digest,
      messageBytes,
      paddedBytes: trace.paddedBytes,
      trace,
    };
  }

  if (algorithm === "MD5") {
    return {
      algorithm,
      digest: md5(text),
      messageBytes,
      paddedBytes: padMessageFor("MD5", messageBytes),
      trace: null,
    };
  }

  const subtleName = algorithm === "SHA-512" ? "SHA-512" : "SHA-1";
  const buf = await crypto.subtle.digest(subtleName, messageBytes as BufferSource);
  const digest = Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  return {
    algorithm,
    digest,
    messageBytes,
    paddedBytes: padMessageFor(algorithm, messageBytes),
    trace: null,
  };
}

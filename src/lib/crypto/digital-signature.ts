import { sha256Trace } from "./sha256";
import { rsaEncryptChar as modPowEncrypt, rsaDecryptChar as modPowDecrypt, type RSAKeyPair } from "./rsa";

// Real RSA signing needs n large enough to hold a full hash digest (with
// padding). Our demo n is only a few thousand at most, so — same honest
// simplification the rest of the app makes with small primes — we reduce
// the real SHA-256 digest down to a number mod n before signing. The hash
// itself is genuine; only the "fits in n" step is a teaching simplification.
export function reduceHashToN(hexDigest: string, n: number): number {
  // Use the last 8 hex chars (32 bits) — plenty of entropy, fits in a
  // regular JS number — then reduce mod n.
  const chunk = hexDigest.slice(-8);
  const value = parseInt(chunk, 16);
  return value % n;
}

export interface SignResult {
  message: string;
  hash: string;
  hashNum: number;
  signature: number;
}

export function signMessage(message: string, keys: RSAKeyPair): SignResult {
  const hash = sha256Trace(message).digest;
  const hashNum = reduceHashToN(hash, keys.n);
  const signature = modPowEncrypt(hashNum, keys.d, keys.n); // "encrypt" with private key = sign
  return { message, hash, hashNum, signature };
}

export interface VerifyResult {
  receivedMessage: string;
  recomputedHash: string;
  recomputedHashNum: number;
  recoveredFromSignature: number;
  valid: boolean;
}

export function verifySignature(
  receivedMessage: string,
  signature: number,
  publicKey: { e: number; n: number }
): VerifyResult {
  const recomputedHash = sha256Trace(receivedMessage).digest;
  const recomputedHashNum = reduceHashToN(recomputedHash, publicKey.n);
  const recoveredFromSignature = modPowDecrypt(signature, publicKey.e, publicKey.n); // "decrypt" with public key = verify
  return {
    receivedMessage,
    recomputedHash,
    recomputedHashNum,
    recoveredFromSignature,
    valid: recomputedHashNum === recoveredFromSignature,
  };
}

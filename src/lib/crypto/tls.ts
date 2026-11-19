// Orchestrates four already-verified engines into a simplified TLS 1.3-style
// handshake: ephemeral Diffie-Hellman for forward-secret key agreement,
// RSA signatures for certificate authentication, SHA-256 for session-key
// derivation, and AES for the actual encrypted application data. Nothing
// here reimplements crypto — it wires together primitives already checked
// against real-world test vectors elsewhere in the app.

import { computeDH, DH_PRESETS, randomPrivateKey } from "./diffie-hellman";
import { generateRSAKeys, RSA_PRESETS, type RSAKeyPair } from "./rsa";
import { signMessage, verifySignature, type SignResult } from "./digital-signature";
import { sha256Trace } from "./sha256";
import { aesEncryptBlock, aesDecrypt, textToBlock, truncateUtf8, bytesToHex } from "./aes";

const DH_PARAMS = DH_PRESETS[1]; // p=97, g=5 — enough headroom for demo nonces
const CA_KEYS: RSAKeyPair = generateRSAKeys(RSA_PRESETS[0].p, RSA_PRESETS[0].q); // trusted root, fixed keypair
export const CERT_SUBJECT = "cryptolab.example";
export const CA_NAME = "CryptoLab Root CA";

function randomHex(bytes = 4): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export interface Certificate {
  subject: string;
  issuer: string;
  serverDHPublic: number;
  signResult: SignResult; // CA's signature over `${subject}|${serverDHPublic}`
}

function issueCertificate(serverDHPublic: number, tampered: boolean): Certificate {
  const subject = tampered ? "evil.example" : CERT_SUBJECT;
  const signResult = signMessage(`${CERT_SUBJECT}|${serverDHPublic}`, CA_KEYS);
  return { subject, issuer: CA_NAME, serverDHPublic, signResult };
}

export interface TLSHandshake {
  dhParams: { p: number; g: number };
  clientPrivate: number;
  serverPrivate: number;
  clientPublic: number;
  serverPublic: number;
  clientNonce: string;
  serverNonce: string;
  ca: { e: number; n: number };
  certificate: Certificate;
  certValid: boolean;
  certRecomputedHashNum: number;
  certRecoveredFromSignature: number;
  sharedSecretClient: number;
  sharedSecretServer: number;
  sessionKeyHex: string; // 32 hex chars = 16 bytes, used directly as the AES-128 key
}

export function runHandshake(tamperedCert = false): TLSHandshake {
  const clientPrivate = randomPrivateKey(DH_PARAMS.p);
  const serverPrivate = randomPrivateKey(DH_PARAMS.p);
  const dh = computeDH(DH_PARAMS.p, DH_PARAMS.g, clientPrivate, serverPrivate);

  const clientNonce = randomHex();
  const serverNonce = randomHex();

  const certificate = issueCertificate(dh.publicB, tamperedCert);
  const certVerify = verifySignature(
    `${certificate.subject}|${certificate.serverDHPublic}`,
    certificate.signResult.signature,
    CA_KEYS
  );

  const kdfInput = `${dh.sharedA}|${clientNonce}|${serverNonce}`;
  const sessionKeyHex = sha256Trace(kdfInput).digest.slice(0, 32);

  return {
    dhParams: DH_PARAMS,
    clientPrivate,
    serverPrivate,
    clientPublic: dh.publicA,
    serverPublic: dh.publicB,
    clientNonce,
    serverNonce,
    ca: { e: CA_KEYS.e, n: CA_KEYS.n },
    certificate,
    certValid: certVerify.valid,
    certRecomputedHashNum: certVerify.recomputedHashNum,
    certRecoveredFromSignature: certVerify.recoveredFromSignature,
    sharedSecretClient: dh.sharedA,
    sharedSecretServer: dh.sharedB,
    sessionKeyHex,
  };
}

function hexToBytes16(hex: string): number[] {
  const bytes = hex.match(/.{2}/g)!.map((b) => parseInt(b, 16));
  const block = new Array(16).fill(0);
  for (let i = 0; i < 16; i++) block[i] = bytes[i] ?? 0;
  return block;
}

export interface EncryptedAppData {
  plaintext: string;
  plainBytes: number[];
  cipherBytes: number[];
  cipherHex: string;
  decryptedBytes: number[];
  decryptedText: string;
  /** true when the text did not fit in the single 16-byte block this demo encrypts, so only its start was sent */
  truncated: boolean;
}

export function encryptAppData(plaintext: string, sessionKeyHex: string): EncryptedAppData {
  const keyBytes = hexToBytes16(sessionKeyHex);
  const plainBytes = textToBlock(plaintext);
  const cipherBytes = aesEncryptBlock(plainBytes, keyBytes);
  const decryptedBytes = aesDecrypt(cipherBytes, keyBytes);
  const decryptedText = new TextDecoder()
    .decode(new Uint8Array(decryptedBytes))
    .replace(/\0+$/, "");
  return {
    plaintext,
    plainBytes,
    cipherBytes,
    cipherHex: bytesToHex(cipherBytes),
    decryptedBytes,
    decryptedText,
    truncated: truncateUtf8(plaintext, 16) !== plaintext,
  };
}

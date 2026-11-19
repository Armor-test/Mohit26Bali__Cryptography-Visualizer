// Real JWT decoding (base64url + JSON parse) and real HMAC-SHA256
// verification via the Web Crypto API — this parses actual tokens, not a
// simulated shape.

export interface DecodedJWT {
  headerB64: string;
  payloadB64: string;
  signatureB64: string;
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
}

export class JWTDecodeError extends Error {}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(input.length / 4) * 4, "=");
  try {
    return decodeURIComponent(
      atob(padded)
        .split("")
        .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
        .join("")
    );
  } catch {
    throw new JWTDecodeError("Invalid base64url segment");
  }
}

function base64UrlEncodeBytes(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Compares two strings in time that does not depend on where they first differ (what a real verifier must do). */
function constantTimeEqual(a: string, b: string): boolean {
  const length = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < length; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

export function decodeJWT(token: string): DecodedJWT {
  const parts = token.trim().split(".");
  if (parts.length !== 3) {
    throw new JWTDecodeError("A JWT must have exactly 3 dot-separated parts: header.payload.signature");
  }
  const [headerB64, payloadB64, signatureB64] = parts;

  let header: Record<string, unknown>;
  let payload: Record<string, unknown>;
  try {
    header = JSON.parse(base64UrlDecode(headerB64));
  } catch {
    throw new JWTDecodeError("Header is not valid base64url-encoded JSON");
  }
  try {
    payload = JSON.parse(base64UrlDecode(payloadB64));
  } catch {
    throw new JWTDecodeError("Payload is not valid base64url-encoded JSON");
  }
  // Valid JSON is not enough: `null`, numbers, strings and arrays would crash the visualiser that lists the claims.
  if (!isPlainObject(header)) throw new JWTDecodeError("Header must be a JSON object");
  if (!isPlainObject(payload)) throw new JWTDecodeError("Payload must be a JSON object");

  return { headerB64, payloadB64, signatureB64, header, payload };
}

/**
 * HMAC accepts an empty key, but WebCrypto refuses to import a zero-length one (it threw an unhandled error as soon as
 * the "secret" box was emptied). HMAC pads the key with zero bytes up to the block size, so a single 0x00 byte is
 * exactly equivalent to an empty key and gives the true HMAC.
 */
function hmacKeyBytes(secret: string): Uint8Array<ArrayBuffer> {
  const bytes = new TextEncoder().encode(secret);
  return bytes.length === 0 ? new Uint8Array([0]) : bytes;
}

export async function verifyHS256(token: string, secret: string): Promise<boolean> {
  const parts = token.trim().split(".");
  if (parts.length !== 3) return false;
  const [headerB64, payloadB64, signatureB64] = parts;
  const signingInput = `${headerB64}.${payloadB64}`;

  const key = await crypto.subtle.importKey("raw", hmacKeyBytes(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sigBuffer = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(signingInput));
  const computedSig = base64UrlEncodeBytes(new Uint8Array(sigBuffer));

  return constantTimeEqual(computedSig, signatureB64);
}

export const EXAMPLE_JWT_SECRET = "cryptolab-secret";

export async function buildExampleJWT(): Promise<string> {
  const header = { alg: "HS256", typ: "JWT" };
  const payload = {
    sub: "1234567890",
    name: "Ada Lovelace",
    role: "admin",
    iat: 1716239022,
  };
  const encode = (obj: unknown) =>
    base64UrlEncodeBytes(new TextEncoder().encode(JSON.stringify(obj)));
  const headerB64 = encode(header);
  const payloadB64 = encode(payload);
  const signingInput = `${headerB64}.${payloadB64}`;

  const key = await crypto.subtle.importKey("raw", hmacKeyBytes(EXAMPLE_JWT_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sigBuffer = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(signingInput));
  const signatureB64 = base64UrlEncodeBytes(new Uint8Array(sigBuffer));

  return `${headerB64}.${payloadB64}.${signatureB64}`;
}

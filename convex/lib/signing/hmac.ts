import { SIGNATURE_PREFIX, SIGNATURE_TOLERANCE_SECONDS } from "./constants";
import type { SignatureHeaders, SignatureVerification, VerifySignatureInput } from "./types";

// Web Crypto rather than node:crypto so this runs in the default Convex runtime,
// in Node and in the edge-runtime test environment without a "use node" split.

const MS_PER_SECOND = 1000;
const HEX_SIGNATURE_PATTERN = /^[0-9a-f]{64}$/;
const HMAC_SHA256: HmacImportParams = { name: "HMAC", hash: "SHA-256" };
const encoder = new TextEncoder();

/** The exact string both sides sign: binding the timestamp stops it being swapped on a captured body. */
export function buildSignedContent(timestamp: string, rawBody: string): string {
  return `${timestamp}.${rawBody}`;
}

export async function computeSignature(secret: string, timestamp: string, rawBody: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), HMAC_SHA256, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, encoder.encode(buildSignedContent(timestamp, rawBody)));
  return toHex(new Uint8Array(digest));
}

export async function signRequestBody(secret: string, rawBody: string, nowMs: number): Promise<SignatureHeaders> {
  const timestamp = String(Math.floor(nowMs / MS_PER_SECOND));
  const signature = await computeSignature(secret, timestamp, rawBody);
  return { timestamp, signature: `${SIGNATURE_PREFIX}${signature}` };
}

export async function verifySignature(input: VerifySignatureInput): Promise<SignatureVerification> {
  const { timestampHeader, signatureHeader } = input;
  if (!timestampHeader || !signatureHeader) return { valid: false, reason: "missing_headers" };
  if (!/^\d+$/.test(timestampHeader)) return { valid: false, reason: "malformed_timestamp" };
  if (!isWithinTolerance(Number(timestampHeader), input.nowMs, input.toleranceSeconds)) {
    return { valid: false, reason: "stale_timestamp" };
  }
  const providedSignature = stripPrefix(signatureHeader);
  if (!providedSignature) return { valid: false, reason: "malformed_signature" };
  const expectedSignature = await computeSignature(input.secret, timestampHeader, input.rawBody);
  return constantTimeEqual(expectedSignature, providedSignature)
    ? { valid: true }
    : { valid: false, reason: "signature_mismatch" };
}

function isWithinTolerance(timestampSeconds: number, nowMs: number, toleranceSeconds = SIGNATURE_TOLERANCE_SECONDS) {
  const ageSeconds = Math.abs(nowMs / MS_PER_SECOND - timestampSeconds);
  return ageSeconds <= toleranceSeconds;
}

function stripPrefix(signatureHeader: string): string | null {
  if (!signatureHeader.startsWith(SIGNATURE_PREFIX)) return null;
  const hex = signatureHeader.slice(SIGNATURE_PREFIX.length).toLowerCase();
  return HEX_SIGNATURE_PATTERN.test(hex) ? hex : null;
}

/** Compares every character so the time taken does not reveal how much of a forged signature matched. */
function constantTimeEqual(expected: string, provided: string): boolean {
  if (expected.length !== provided.length) return false;
  let difference = 0;
  for (let index = 0; index < expected.length; index++) {
    difference |= expected.charCodeAt(index) ^ provided.charCodeAt(index);
  }
  return difference === 0;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

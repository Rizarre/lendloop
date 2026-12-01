// @vitest-environment node
import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { SIGNATURE_PREFIX, SIGNATURE_TOLERANCE_SECONDS } from "../convex/lib/signing/constants";
import { computeSignature, signRequestBody, verifySignature } from "../convex/lib/signing/hmac";
import { generateTestSecret } from "./helpers/backend";

const NOW_MS = Date.parse("2026-12-01T12:00:00.000Z");
const BODY = JSON.stringify({ loanId: "loan_1", status: "approved" });

async function verify(overrides: Partial<Parameters<typeof verifySignature>[0]> & { secret: string }) {
  const signed = await signRequestBody(overrides.secret, BODY, NOW_MS);
  return await verifySignature({
    rawBody: BODY,
    timestampHeader: signed.timestamp,
    signatureHeader: signed.signature,
    nowMs: NOW_MS,
    ...overrides,
  });
}

describe("webhook signatures", () => {
  it("accepts a request signed with the shared secret", async () => {
    expect(await verify({ secret: generateTestSecret() })).toEqual({ valid: true });
  });

  it("rejects a body changed after signing", async () => {
    const result = await verify({ secret: generateTestSecret(), rawBody: BODY.replace("approved", "returned") });
    expect(result).toEqual({ valid: false, reason: "signature_mismatch" });
  });

  it("rejects a signature made with a different secret", async () => {
    const secret = generateTestSecret();
    const forged = await signRequestBody(generateTestSecret(), BODY, NOW_MS);
    const result = await verifySignature({
      secret,
      rawBody: BODY,
      timestampHeader: forged.timestamp,
      signatureHeader: forged.signature,
      nowMs: NOW_MS,
    });
    expect(result).toEqual({ valid: false, reason: "signature_mismatch" });
  });

  it("rejects a stale request even when the signature is valid (replay)", async () => {
    const later = NOW_MS + (SIGNATURE_TOLERANCE_SECONDS + 1) * 1000;
    expect(await verify({ secret: generateTestSecret(), nowMs: later })).toEqual({
      valid: false,
      reason: "stale_timestamp",
    });
  });

  it("rejects a timestamp from the future beyond the tolerance", async () => {
    const earlier = NOW_MS - (SIGNATURE_TOLERANCE_SECONDS + 1) * 1000;
    expect(await verify({ secret: generateTestSecret(), nowMs: earlier })).toMatchObject({ valid: false });
  });

  it("accepts a request at the edge of the tolerance window", async () => {
    const edge = NOW_MS + SIGNATURE_TOLERANCE_SECONDS * 1000;
    expect(await verify({ secret: generateTestSecret(), nowMs: edge })).toEqual({ valid: true });
  });

  it("rejects missing or malformed headers", async () => {
    const secret = generateTestSecret();
    expect(await verify({ secret, signatureHeader: null })).toEqual({ valid: false, reason: "missing_headers" });
    expect(await verify({ secret, timestampHeader: "12:00" })).toEqual({ valid: false, reason: "malformed_timestamp" });
    expect(await verify({ secret, signatureHeader: "md5=abc" })).toEqual({
      valid: false,
      reason: "malformed_signature",
    });
  });

  it("matches the node:crypto HMAC the n8n Code nodes compute", async () => {
    const secret = generateTestSecret();
    const timestamp = String(Math.floor(NOW_MS / 1000));
    const fromNode = createHmac("sha256", secret).update(`${timestamp}.${BODY}`).digest("hex");
    expect(await computeSignature(secret, timestamp, BODY)).toBe(fromNode);
    const signed = await signRequestBody(secret, BODY, NOW_MS);
    expect(signed.signature).toBe(`${SIGNATURE_PREFIX}${fromNode}`);
  });
});

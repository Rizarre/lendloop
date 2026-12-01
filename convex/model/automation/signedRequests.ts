import { describeError } from "../../lib/errorMessages";
import { jsonResponse } from "../../lib/http/responses";
import { SIGNATURE_HEADER, TIMESTAMP_HEADER } from "../../lib/signing/constants";
import { verifySignature } from "../../lib/signing/hmac";
import { readWebhookSecret } from "./webhookDelivery";

const UNAUTHORIZED = 401;
const SERVER_ERROR = 500;

/**
 * Checks the HMAC headers on a request from n8n. Returns the response to send
 * when the request must be refused, or null when it may proceed. The caller
 * gets one generic 401; the precise reason goes to the logs only, so a
 * caller probing the endpoint learns nothing about which check failed.
 */
export async function rejectUnsignedRequest(
  request: Request,
  rawBody: string,
  nowMs: number,
): Promise<Response | null> {
  const secret = readSecretOrNull();
  if (!secret) return jsonResponse(SERVER_ERROR, { error: "integration_not_configured" });
  const verification = await verifySignature({
    secret,
    rawBody,
    timestampHeader: request.headers.get(TIMESTAMP_HEADER),
    signatureHeader: request.headers.get(SIGNATURE_HEADER),
    nowMs,
  });
  if (verification.valid) return null;
  console.warn(`Rejected n8n request to ${new URL(request.url).pathname}: ${verification.reason}`);
  return jsonResponse(UNAUTHORIZED, { error: "invalid_signature" });
}

function readSecretOrNull(): string | null {
  try {
    return readWebhookSecret();
  } catch (error) {
    console.error(`Inbound n8n request refused: ${describeError(error)}`);
    return null;
  }
}

import { describeError } from "../../lib/errorMessages";
import { ConfigurationError } from "../../lib/errors/errors";
import { MIN_SECRET_LENGTH, SIGNATURE_HEADER, TIMESTAMP_HEADER } from "../../lib/signing/constants";
import { signRequestBody } from "../../lib/signing/hmac";
import {
  ENV_REQUEST_WEBHOOK_URL,
  ENV_WEBHOOK_SECRET,
  RETRY_BASE_DELAY_MS,
  RETRY_MAX_DELAY_MS,
  RETRYABLE_CLIENT_STATUSES,
  WEBHOOK_TIMEOUT_MS,
} from "./constants";
import type { DeliveryOutcome, OutboundWebhookConfig, RequestNotificationPayload } from "./types";

const HTTP_SERVER_ERROR_MIN = 500;
const HTTP_SUCCESS_MIN = 200;
const HTTP_SUCCESS_MAX = 299;

export function readOutboundWebhookConfig(): OutboundWebhookConfig {
  return { url: readWebhookUrl(), secret: readWebhookSecret() };
}

/** Shared with the inbound endpoints: one secret, checked the same way in both directions. */
export function readWebhookSecret(): string {
  const secret = process.env[ENV_WEBHOOK_SECRET];
  if (!secret) throw new ConfigurationError(`${ENV_WEBHOOK_SECRET} is not set on the Convex deployment.`);
  if (secret.length < MIN_SECRET_LENGTH) {
    throw new ConfigurationError(`${ENV_WEBHOOK_SECRET} must be at least ${MIN_SECRET_LENGTH} characters.`);
  }
  return secret;
}

function readWebhookUrl(): string {
  const url = process.env[ENV_REQUEST_WEBHOOK_URL];
  if (!url) throw new ConfigurationError(`${ENV_REQUEST_WEBHOOK_URL} is not set on the Convex deployment.`);
  return url;
}

/** Reads the settings and makes one attempt. A missing setting is a permanent failure, not a retry. */
export async function deliverRequestNotificationPayload(
  payload: RequestNotificationPayload,
  nowMs: number,
): Promise<DeliveryOutcome> {
  try {
    return await postSignedJson(readOutboundWebhookConfig(), JSON.stringify(payload), nowMs);
  } catch (error) {
    if (error instanceof ConfigurationError) return { delivered: false, retryable: false, detail: error.message };
    throw error;
  }
}

/** One signed POST. Never throws: every failure comes back as an outcome the caller can record. */
export async function postSignedJson(
  config: OutboundWebhookConfig,
  body: string,
  nowMs: number,
): Promise<DeliveryOutcome> {
  const { timestamp, signature } = await signRequestBody(config.secret, body, nowMs);
  try {
    const response = await fetchWithTimeout(config.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", [TIMESTAMP_HEADER]: timestamp, [SIGNATURE_HEADER]: signature },
      body,
    });
    return classifyHttpStatus(response.status);
  } catch (error) {
    return { delivered: false, retryable: true, detail: `Could not reach n8n: ${describeError(error)}` };
  }
}

export function classifyHttpStatus(status: number): DeliveryOutcome {
  if (status >= HTTP_SUCCESS_MIN && status <= HTTP_SUCCESS_MAX) {
    return { delivered: true, detail: `n8n accepted it (HTTP ${status})` };
  }
  const retryable = status >= HTTP_SERVER_ERROR_MIN || RETRYABLE_CLIENT_STATUSES.includes(status);
  return { delivered: false, retryable, detail: `n8n answered HTTP ${status}` };
}

/** Exponential backoff after the given failed attempt: 30s, 60s, 120s, ... capped at 10 minutes. */
export function retryDelayMs(failedAttempt: number): number {
  return Math.min(RETRY_BASE_DELAY_MS * 2 ** (failedAttempt - 1), RETRY_MAX_DELAY_MS);
}

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

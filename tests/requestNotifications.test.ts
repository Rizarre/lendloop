import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../convex/_generated/api";
import { MAX_DELIVERY_ATTEMPTS } from "../convex/model/automation/constants";
import { classifyHttpStatus, retryDelayMs } from "../convex/model/automation/webhookDelivery";
import { SIGNATURE_HEADER, TIMESTAMP_HEADER } from "../convex/lib/signing/constants";
import { verifySignature } from "../convex/lib/signing/hmac";
import {
  configureIntegration,
  createTestBackend,
  generateTestSecret,
  listEvents,
  listTool,
  requestLoan,
  signIn,
  TEST_WEBHOOK_URL,
  type SignedInClient,
  type TestBackend,
} from "./helpers/backend";
import { type FetchMock, restoreEnvironment, useFakeEnvironment } from "./helpers/fakeEnvironment";

let backend: TestBackend;
let fetchMock: FetchMock;
let secret: string;
let rosa: SignedInClient;
let ben: SignedInClient;

beforeEach(async () => {
  fetchMock = useFakeEnvironment();
  secret = generateTestSecret();
  configureIntegration(secret);
  backend = createTestBackend();
  rosa = await signIn(backend, "Rosa");
  ben = await signIn(backend, "Ben");
});

afterEach(restoreEnvironment);

async function runScheduledDeliveries(): Promise<void> {
  await backend.finishAllScheduledFunctions(vi.runAllTimers);
}

function sentRequest(callIndex = 0): { url: string; body: string; headers: Headers } {
  const [url, init] = fetchMock.mock.calls[callIndex];
  return { url: String(url), body: String(init?.body), headers: new Headers(init?.headers) };
}

async function requestTheDrill() {
  return await requestLoan(ben, await listTool(rosa), "2026-12-03", "2026-12-05");
}

describe("request notifications (Convex → n8n)", () => {
  it("queues one event with the loan change, then marks it sent once n8n accepts it", async () => {
    const loanId = await requestTheDrill();
    expect(await listEvents(backend, loanId)).toMatchObject([
      { kind: "request_notification", status: "pending", attempts: 0 },
    ]);
    await runScheduledDeliveries();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sentRequest().url).toBe(TEST_WEBHOOK_URL);
    expect(await listEvents(backend, loanId)).toMatchObject([
      { status: "sent", attempts: 1, detail: "Notified the lender about the new request" },
    ]);
  });

  it("sends only the fields the notification needs", async () => {
    const loanId = await requestTheDrill();
    await runScheduledDeliveries();
    expect(JSON.parse(sentRequest().body)).toEqual({
      eventId: `request_notification:${loanId}:requested`,
      loanId,
      status: "requested",
      reason: null,
      recipientRole: "lender",
      recipientName: "Rosa",
      recipientEmail: "rosa@example.com",
      counterpartName: "Ben",
      toolName: "Cordless drill",
      startDate: "2026-12-03",
      endDate: "2026-12-05",
      occurredAt: expect.stringMatching(/^2026-12-01T12:00/),
    });
  });

  it("signs the exact body it sends", async () => {
    await requestTheDrill();
    await runScheduledDeliveries();
    const { body, headers } = sentRequest();
    const verification = await verifySignature({
      secret,
      rawBody: body,
      timestampHeader: headers.get(TIMESTAMP_HEADER),
      signatureHeader: headers.get(SIGNATURE_HEADER),
      nowMs: Date.now(),
    });
    expect(verification).toEqual({ valid: true });
  });

  it("notifies the other participant: the borrower on approval, the declined borrower on an auto-decline", async () => {
    const ana = await signIn(backend, "Ana");
    const toolId = await listTool(rosa);
    const bensLoan = await requestLoan(ben, toolId, "2026-12-03", "2026-12-05");
    await requestLoan(ana, toolId, "2026-12-04", "2026-12-06");
    await rosa.mutation(api.loans.approve, { loanId: bensLoan });
    await runScheduledDeliveries();
    const payloads = fetchMock.mock.calls.map(([, init]) => JSON.parse(String(init?.body)));
    expect(payloads.map(({ status, recipientName, reason }) => ({ status, recipientName, reason }))).toEqual(
      expect.arrayContaining([
        { status: "approved", recipientName: "Ben", reason: null },
        { status: "declined", recipientName: "Ana", reason: "dates_unavailable" },
      ]),
    );
  });

  it("retries a failed delivery with backoff and records each attempt", async () => {
    fetchMock.mockResolvedValueOnce(new Response("busy", { status: 503 }));
    const loanId = await requestTheDrill();
    await runScheduledDeliveries();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(await listEvents(backend, loanId)).toMatchObject([{ status: "sent", attempts: 2 }]);
  });

  it("gives up after the maximum attempts and leaves the failure visible", async () => {
    fetchMock.mockImplementation(async () => new Response("down", { status: 500 }));
    const loanId = await requestTheDrill();
    await runScheduledDeliveries();
    expect(fetchMock).toHaveBeenCalledTimes(MAX_DELIVERY_ATTEMPTS);
    const [event] = await listEvents(backend, loanId);
    expect(event).toMatchObject({ status: "failed", attempts: MAX_DELIVERY_ATTEMPTS });
    expect(event.detail).toMatch(/HTTP 500/);
    expect((await ben.query(api.loans.listMyRequests, {}))[0].activity[0]).toMatchObject({ status: "failed" });
  });

  it("does not retry a request n8n rejected as invalid", async () => {
    fetchMock.mockResolvedValue(new Response("bad signature", { status: 401 }));
    const loanId = await requestTheDrill();
    await runScheduledDeliveries();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(await listEvents(backend, loanId)).toMatchObject([{ status: "failed", attempts: 1 }]);
  });

  it("retries when n8n cannot be reached at all", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
    const loanId = await requestTheDrill();
    await runScheduledDeliveries();
    expect(await listEvents(backend, loanId)).toMatchObject([{ status: "sent", attempts: 2 }]);
  });

  it("fails visibly, without calling anything, when the webhook is not configured", async () => {
    vi.stubEnv("N8N_REQUEST_WEBHOOK_URL", "");
    const loanId = await requestTheDrill();
    await runScheduledDeliveries();
    expect(fetchMock).not.toHaveBeenCalled();
    const [event] = await listEvents(backend, loanId);
    expect(event).toMatchObject({ status: "failed" });
    expect(event.detail).toMatch(/N8N_REQUEST_WEBHOOK_URL is not set/);
  });

  it("refuses a webhook secret that is too short", async () => {
    vi.stubEnv("LENDLOOP_WEBHOOK_SECRET", "short");
    const loanId = await requestTheDrill();
    await runScheduledDeliveries();
    expect(fetchMock).not.toHaveBeenCalled();
    expect((await listEvents(backend, loanId))[0].detail).toMatch(/at least 32 characters/);
  });
});

describe("delivery policy", () => {
  it.each([
    [200, true, false],
    [202, true, false],
    [500, false, true],
    [503, false, true],
    [429, false, true],
    [408, false, true],
    [400, false, false],
    [401, false, false],
    [404, false, false],
    [301, false, false],
  ])("HTTP %i → delivered %s, retryable %s", (status, delivered, retryable) => {
    const outcome = classifyHttpStatus(status);
    expect(outcome.delivered).toBe(delivered);
    if (!outcome.delivered) expect(outcome.retryable).toBe(retryable);
  });

  it("backs off exponentially and caps the wait", () => {
    expect([1, 2, 3, 4, 10].map(retryDelayMs)).toEqual([30_000, 60_000, 120_000, 240_000, 600_000]);
  });
});

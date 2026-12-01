import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../convex/_generated/api";
import type { Id } from "../convex/_generated/dataModel";
import { SIGNATURE_HEADER, TIMESTAMP_HEADER } from "../convex/lib/signing/constants";
import { signRequestBody } from "../convex/lib/signing/hmac";
import {
  configureIntegration,
  createTestBackend,
  generateTestSecret,
  listEvents,
  listTool,
  requestLoan,
  signIn,
  type SignedInClient,
  type TestBackend,
} from "./helpers/backend";
import { restoreEnvironment, useFakeEnvironment } from "./helpers/fakeEnvironment";

const THREE_DAYS_LATER = new Date("2026-12-06T12:00:00.000Z");

let backend: TestBackend;
let secret: string;
let rosa: SignedInClient;
let ben: SignedInClient;

beforeEach(async () => {
  useFakeEnvironment();
  secret = generateTestSecret();
  configureIntegration(secret);
  backend = createTestBackend();
  rosa = await signIn(backend, "Rosa");
  ben = await signIn(backend, "Ben");
});

afterEach(restoreEnvironment);

/** Borrows from Dec 1 to Dec 3, then moves the clock to Dec 6: three days overdue. */
async function createOverdueLoan(): Promise<Id<"loans">> {
  const loanId = await requestLoan(ben, await listTool(rosa), "2026-12-01", "2026-12-03");
  await rosa.mutation(api.loans.approve, { loanId });
  vi.setSystemTime(THREE_DAYS_LATER);
  return loanId;
}

async function signedFetch(path: string, init: { method: "GET" | "POST"; body?: string; signWith?: string }) {
  const body = init.body ?? "";
  const { timestamp, signature } = await signRequestBody(init.signWith ?? secret, body, Date.now());
  return await backend.fetch(path, {
    method: init.method,
    body: init.method === "POST" ? body : undefined,
    headers: { [TIMESTAMP_HEADER]: timestamp, [SIGNATURE_HEADER]: signature },
  });
}

async function fetchOverdue() {
  const response = await signedFetch("/overdue-loans", { method: "GET" });
  expect(response.status).toBe(200);
  return await response.json();
}

async function reportReminder(report: object) {
  return await signedFetch("/reminder-status", { method: "POST", body: JSON.stringify(report) });
}

describe("GET /overdue-loans", () => {
  it("returns only what a reminder needs, for approved loans past their end date", async () => {
    const loanId = await createOverdueLoan();
    expect(await fetchOverdue()).toEqual({
      date: "2026-12-06",
      count: 1,
      loans: [
        {
          loanId,
          idempotencyKey: `overdue_reminder:${loanId}:2026-12-06`,
          toolName: "Cordless drill",
          endDate: "2026-12-03",
          daysOverdue: 3,
          borrowerName: "Ben",
          borrowerEmail: "ben@example.com",
        },
      ],
    });
  });

  it("skips loans that were returned, end today, or were never approved", async () => {
    const toolId = await listTool(rosa);
    const returned = await requestLoan(ben, toolId, "2026-12-01", "2026-12-02");
    await rosa.mutation(api.loans.approve, { loanId: returned });
    await rosa.mutation(api.loans.markReturned, { loanId: returned });
    const endsToday = await requestLoan(ben, toolId, "2026-12-04", "2026-12-06");
    await rosa.mutation(api.loans.approve, { loanId: endsToday });
    await requestLoan(ben, toolId, "2026-12-01", "2026-12-01");
    vi.setSystemTime(THREE_DAYS_LATER);
    expect(await fetchOverdue()).toMatchObject({ count: 0, loans: [] });
  });

  it("refuses unsigned, wrongly signed and stale requests", async () => {
    await createOverdueLoan();
    expect((await backend.fetch("/overdue-loans", { method: "GET" })).status).toBe(401);
    expect((await signedFetch("/overdue-loans", { method: "GET", signWith: generateTestSecret() })).status).toBe(401);
    const { timestamp, signature } = await signRequestBody(secret, "", Date.now());
    vi.setSystemTime(Date.now() + 10 * 60 * 1000);
    const replayed = await backend.fetch("/overdue-loans", {
      method: "GET",
      headers: { [TIMESTAMP_HEADER]: timestamp, [SIGNATURE_HEADER]: signature },
    });
    expect(replayed.status).toBe(401);
  });

  it("answers 500 rather than accepting requests when the secret is not configured", async () => {
    vi.stubEnv("LENDLOOP_WEBHOOK_SECRET", "");
    expect((await backend.fetch("/overdue-loans", { method: "GET" })).status).toBe(500);
  });
});

describe("POST /reminder-status", () => {
  it("records a reminder once, however many times n8n retries", async () => {
    const loanId = await createOverdueLoan();
    const report = { loanId, idempotencyKey: `overdue_reminder:${loanId}:2026-12-06`, status: "sent" };
    expect(await (await reportReminder(report)).json()).toEqual({ outcome: "recorded" });
    expect(await (await reportReminder(report)).json()).toEqual({ outcome: "duplicate" });
    expect(await (await reportReminder(report)).json()).toEqual({ outcome: "duplicate" });
    const reminders = (await listEvents(backend, loanId)).filter((event) => event.kind === "overdue_reminder");
    expect(reminders).toHaveLength(1);
    expect(reminders[0]).toMatchObject({ status: "sent", attempts: 1 });
  });

  it("stops listing a loan once today's reminder is sent, and lists it again tomorrow", async () => {
    const loanId = await createOverdueLoan();
    await reportReminder({ loanId, idempotencyKey: `overdue_reminder:${loanId}:2026-12-06`, status: "sent" });
    expect(await fetchOverdue()).toMatchObject({ count: 0 });
    vi.setSystemTime(new Date("2026-12-07T12:00:00.000Z"));
    expect(await fetchOverdue()).toMatchObject({
      count: 1,
      loans: [{ idempotencyKey: `overdue_reminder:${loanId}:2026-12-07` }],
    });
  });

  it("lets a later success replace a failure, but never the other way round", async () => {
    const loanId = await createOverdueLoan();
    const key = `overdue_reminder:${loanId}:2026-12-06`;
    await reportReminder({ loanId, idempotencyKey: key, status: "failed", detail: "SMTP timeout" });
    expect(await fetchOverdue()).toMatchObject({ count: 1 });
    expect(await (await reportReminder({ loanId, idempotencyKey: key, status: "sent" })).json()).toEqual({
      outcome: "updated",
    });
    expect(await (await reportReminder({ loanId, idempotencyKey: key, status: "failed" })).json()).toEqual({
      outcome: "duplicate",
    });
    expect((await listEvents(backend, loanId)).find((event) => event.idempotencyKey === key)).toMatchObject({
      status: "sent",
      attempts: 2,
    });
  });

  it("shows the reminder in the borrower's and the lender's loan activity", async () => {
    const loanId = await createOverdueLoan();
    await reportReminder({ loanId, idempotencyKey: `overdue_reminder:${loanId}:2026-12-06`, status: "sent" });
    const [loan] = await ben.query(api.loans.listMyRequests, {});
    expect(loan).toMatchObject({ isOverdue: true });
    expect(loan.activity[0]).toMatchObject({ kind: "overdue_reminder", status: "sent" });
    expect((await rosa.query(api.loans.listIncoming, {}))[0].activity[0]).toMatchObject({ kind: "overdue_reminder" });
  });

  it.each([
    [{ loanId: "not-a-real-id", idempotencyKey: "overdue_reminder:not-a-real-id:2026-12-06", status: "sent" }, 404],
    [{ idempotencyKey: "x", status: "sent" }, 400],
    [{ loanId: "LOAN", idempotencyKey: "overdue_reminder:LOAN:2026-12-06", status: "delivered" }, 400],
  ])("rejects a malformed report %j with %i", async (report, status) => {
    const loanId = await createOverdueLoan();
    const body = JSON.parse(JSON.stringify(report).replaceAll("LOAN", loanId));
    expect((await reportReminder(body)).status).toBe(status);
  });

  it("rejects a key that belongs to a different loan", async () => {
    const loanId = await createOverdueLoan();
    const response = await reportReminder({
      loanId,
      idempotencyKey: "overdue_reminder:other:2026-12-06",
      status: "sent",
    });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "key_mismatch" });
  });

  it("rejects a body that is not JSON, and one that is too large", async () => {
    await createOverdueLoan();
    expect((await signedFetch("/reminder-status", { method: "POST", body: "not json" })).status).toBe(400);
    expect((await signedFetch("/reminder-status", { method: "POST", body: "x".repeat(5000) })).status).toBe(413);
  });
});

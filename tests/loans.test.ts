import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { api } from "../convex/_generated/api";
import {
  createTestBackend,
  getLoan,
  listTool,
  requestLoan,
  signIn,
  type SignedInClient,
  type TestBackend,
} from "./helpers/backend";
import { restoreEnvironment, useFakeEnvironment } from "./helpers/fakeEnvironment";

let backend: TestBackend;
let rosa: SignedInClient;
let ben: SignedInClient;
let ana: SignedInClient;

beforeEach(async () => {
  useFakeEnvironment();
  backend = createTestBackend();
  [rosa, ben, ana] = [await signIn(backend, "Rosa"), await signIn(backend, "Ben"), await signIn(backend, "Ana")];
});

afterEach(restoreEnvironment);

describe("borrow requests", () => {
  it("creates a request on someone else's listed tool", async () => {
    const toolId = await listTool(rosa);
    const loanId = await requestLoan(ben, toolId, "2026-12-03", "2026-12-05");
    expect(await getLoan(backend, loanId)).toMatchObject({ status: "requested", toolName: "Cordless drill" });
    expect(await rosa.query(api.loans.listIncoming, {})).toHaveLength(1);
  });

  it("refuses to let anyone borrow their own tool", async () => {
    const toolId = await listTool(rosa);
    await expect(requestLoan(rosa, toolId, "2026-12-03", "2026-12-05")).rejects.toThrow(/your own tool/);
  });

  it("refuses an unlisted tool", async () => {
    const toolId = await listTool(rosa);
    await rosa.mutation(api.tools.update, {
      toolId,
      isListed: false,
      name: "Drill",
      category: "power_tools",
      condition: "good",
      description: "",
    });
    await expect(requestLoan(ben, toolId, "2026-12-03", "2026-12-05")).rejects.toThrow(/not listed/);
  });

  it.each([
    ["2026-12-05", "2026-12-03", /end date/],
    ["2026-11-20", "2026-11-22", /past/],
    ["2026-02-30", "2026-03-02", /real calendar dates/],
    ["2026-12-03", "2027-01-15", /at most 30 days/],
    ["2027-06-01", "2027-06-02", /days ahead/],
  ])("rejects the range %s to %s", async (startDate, endDate, message) => {
    const toolId = await listTool(rosa);
    await expect(requestLoan(ben, toolId, startDate, endDate)).rejects.toThrow(message);
  });

  it("accepts yesterday's date, since a neighbor's local 'today' can trail UTC", async () => {
    const toolId = await listTool(rosa);
    await expect(requestLoan(ben, toolId, "2026-11-30", "2026-12-02")).resolves.toBeDefined();
  });

  it("refuses a second pending request from the same borrower for overlapping dates", async () => {
    const toolId = await listTool(rosa);
    await requestLoan(ben, toolId, "2026-12-03", "2026-12-05");
    await expect(requestLoan(ben, toolId, "2026-12-05", "2026-12-06")).rejects.toThrow(
      /already have a pending request/,
    );
  });
});

describe("approving and closing loans", () => {
  it("refuses to approve twice", async () => {
    const loanId = await requestLoan(ben, await listTool(rosa), "2026-12-03", "2026-12-05");
    await rosa.mutation(api.loans.approve, { loanId });
    await expect(rosa.mutation(api.loans.approve, { loanId })).rejects.toThrow(/can't approve a loan that is approved/);
  });

  it("refuses requests for dates that overlap an approved loan", async () => {
    const toolId = await listTool(rosa);
    await rosa.mutation(api.loans.approve, { loanId: await requestLoan(ben, toolId, "2026-12-03", "2026-12-05") });
    await expect(requestLoan(ana, toolId, "2026-12-05", "2026-12-07")).rejects.toThrow(/overlap an approved loan/);
    await expect(requestLoan(ana, toolId, "2026-12-06", "2026-12-07")).resolves.toBeDefined();
  });

  it("declines the other pending requests that an approval rules out", async () => {
    const toolId = await listTool(rosa);
    const bensLoan = await requestLoan(ben, toolId, "2026-12-03", "2026-12-05");
    const anasClash = await requestLoan(ana, toolId, "2026-12-04", "2026-12-06");
    const anasLater = await requestLoan(ana, toolId, "2026-12-10", "2026-12-11");
    await rosa.mutation(api.loans.approve, { loanId: bensLoan });
    expect(await getLoan(backend, anasClash)).toMatchObject({ status: "declined", declineReason: "dates_unavailable" });
    expect(await getLoan(backend, anasLater)).toMatchObject({ status: "requested" });
  });

  it("lets the lender decline and the borrower cancel", async () => {
    const toolId = await listTool(rosa);
    const declined = await requestLoan(ben, toolId, "2026-12-03", "2026-12-05");
    const cancelled = await requestLoan(ana, toolId, "2026-12-08", "2026-12-09");
    await rosa.mutation(api.loans.decline, { loanId: declined });
    await ana.mutation(api.loans.cancel, { loanId: cancelled });
    expect(await getLoan(backend, declined)).toMatchObject({ status: "declined", declineReason: "declined_by_lender" });
    expect(await getLoan(backend, cancelled)).toMatchObject({ status: "cancelled" });
  });

  it("marks an in-progress loan returned and frees the tool", async () => {
    const toolId = await listTool(rosa);
    const loanId = await requestLoan(ben, toolId, "2026-12-01", "2026-12-03");
    await rosa.mutation(api.loans.approve, { loanId });
    expect((await ben.query(api.tools.browse, {}))[0].availability).toMatchObject({
      state: "on_loan",
      until: "2026-12-03",
    });
    await rosa.mutation(api.loans.markReturned, { loanId });
    expect((await ben.query(api.tools.browse, {}))[0].availability.state).toBe("available");
  });
});

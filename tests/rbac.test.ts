import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { api } from "../convex/_generated/api";
import {
  createTestBackend,
  DRILL,
  getLoan,
  listTool,
  requestLoan,
  signIn,
  signInAsAdmin,
  type SignedInClient,
  type TestBackend,
} from "./helpers/backend";
import { restoreEnvironment, useFakeEnvironment } from "./helpers/fakeEnvironment";

let backend: TestBackend;
let rosa: SignedInClient;
let ben: SignedInClient;

beforeEach(async () => {
  useFakeEnvironment();
  backend = createTestBackend();
  rosa = await signIn(backend, "Rosa");
  ben = await signIn(backend, "Ben");
});

afterEach(restoreEnvironment);

describe("signed-out visitors", () => {
  it("see only the name and category of available tools", async () => {
    await listTool(rosa);
    expect(await backend.query(api.tools.listPublic, {})).toEqual([
      { name: "Cordless drill", category: "power_tools" },
    ]);
  });

  it("do not see tools that are out on loan", async () => {
    const loanId = await requestLoan(ben, await listTool(rosa), "2026-12-01", "2026-12-02");
    await rosa.mutation(api.loans.approve, { loanId });
    expect(await backend.query(api.tools.listPublic, {})).toEqual([]);
  });

  it("cannot call anything else", async () => {
    await expect(backend.query(api.tools.browse, {})).rejects.toThrow(/Sign in/);
    await expect(backend.mutation(api.tools.create, DRILL)).rejects.toThrow(/Sign in/);
    expect(await backend.query(api.users.me, {})).toBeNull();
  });
});

describe("regular users", () => {
  it("cannot edit or delete someone else's listing", async () => {
    const toolId = await listTool(rosa);
    await expect(
      ben.mutation(api.tools.update, { toolId, isListed: true, ...DRILL, name: "Mine now" }),
    ).rejects.toThrow(/your own listings/);
    await expect(ben.mutation(api.tools.remove, { toolId })).rejects.toThrow(/your own listings/);
  });

  it("can edit, unlist and delete their own listing", async () => {
    const toolId = await listTool(rosa);
    await rosa.mutation(api.tools.update, { toolId, isListed: false, ...DRILL, name: "  Impact driver  " });
    expect(await rosa.query(api.tools.listMine, {})).toMatchObject([{ name: "Impact driver", isListed: false }]);
    await rosa.mutation(api.tools.remove, { toolId });
    expect(await rosa.query(api.tools.listMine, {})).toEqual([]);
  });

  it("cannot approve, decline or return loans on tools they do not own", async () => {
    const ana = await signIn(backend, "Ana");
    const loanId = await requestLoan(ben, await listTool(rosa), "2026-12-03", "2026-12-05");
    await expect(ana.mutation(api.loans.approve, { loanId })).rejects.toThrow(/Loan was not found/);
    await expect(ben.mutation(api.loans.approve, { loanId })).rejects.toThrow(/Only the lender/);
    await expect(ana.mutation(api.loans.markReturned, { loanId })).rejects.toThrow(/Loan was not found/);
  });

  it("cannot cancel someone else's request", async () => {
    const loanId = await requestLoan(ben, await listTool(rosa), "2026-12-03", "2026-12-05");
    await expect(rosa.mutation(api.loans.cancel, { loanId })).rejects.toThrow(/Only the borrower/);
  });

  it("see their own loans only", async () => {
    const ana = await signIn(backend, "Ana");
    await requestLoan(ben, await listTool(rosa), "2026-12-03", "2026-12-05");
    expect(await ben.query(api.loans.listMyRequests, {})).toHaveLength(1);
    expect(await ana.query(api.loans.listMyRequests, {})).toEqual([]);
    expect(await ana.query(api.loans.listIncoming, {})).toEqual([]);
  });

  it("are refused every admin function", async () => {
    const toolId = await listTool(rosa);
    await expect(ben.query(api.admin.listAllLoans, {})).rejects.toThrow(/Only admins/);
    await expect(ben.mutation(api.admin.removeListing, { toolId })).rejects.toThrow(/Only admins/);
    const rosaId = await backend.run(async (ctx) => (await ctx.db.get(toolId))!.ownerId);
    await expect(ben.mutation(api.admin.setTrustedLender, { userId: rosaId, trusted: true })).rejects.toThrow(
      /Only admins/,
    );
  });

  it("cannot make themselves admin through store, whatever the token says", async () => {
    const sneaky = backend.withIdentity({ subject: "sneaky", name: "Sneaky", email: "sneaky@example.com" });
    await sneaky.mutation(api.users.store, {});
    expect(await sneaky.query(api.users.me, {})).toMatchObject({ role: "user", trustedLender: false });
  });
});

describe("admins", () => {
  it("can remove any listing, which declines its pending requests", async () => {
    const admin = await signInAsAdmin(backend, "Ada");
    const toolId = await listTool(rosa);
    const loanId = await requestLoan(ben, toolId, "2026-12-03", "2026-12-05");
    await admin.mutation(api.admin.removeListing, { toolId });
    expect(await backend.run(async (ctx) => await ctx.db.get(toolId))).toBeNull();
    expect(await getLoan(backend, loanId)).toMatchObject({ status: "declined", declineReason: "listing_removed" });
  });

  it("cannot remove a listing while it has an approved loan", async () => {
    const admin = await signInAsAdmin(backend, "Ada");
    const toolId = await listTool(rosa);
    await rosa.mutation(api.loans.approve, { loanId: await requestLoan(ben, toolId, "2026-12-03", "2026-12-05") });
    await expect(admin.mutation(api.admin.removeListing, { toolId })).rejects.toThrow(/approved loan/);
  });

  it("can mark a lender as trusted, which shows on their listings", async () => {
    const admin = await signInAsAdmin(backend, "Ada");
    await listTool(rosa);
    const rosaRow = (await admin.query(api.admin.listUsers, {})).find((user) => user.name === "Rosa")!;
    await admin.mutation(api.admin.setTrustedLender, { userId: rosaRow._id, trusted: true });
    expect((await ben.query(api.tools.browse, {}))[0].owner).toEqual({ name: "Rosa", trustedLender: true });
  });

  it("can view every loan", async () => {
    const admin = await signInAsAdmin(backend, "Ada");
    await requestLoan(ben, await listTool(rosa), "2026-12-03", "2026-12-05");
    expect(await admin.query(api.admin.listAllLoans, {})).toMatchObject([{ lenderName: "Rosa", borrowerName: "Ben" }]);
  });
});

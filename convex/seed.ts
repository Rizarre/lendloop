import type { Id } from "./_generated/dataModel";
import { internalMutation, type MutationCtx } from "./_generated/server";
import { addDays, todayUtc } from "./lib/dates/isoDates";
import type { IsoDate } from "./lib/dates/types";
import type { LoanStatus } from "./model/loans/types";
import type { ToolDetails } from "./model/tools/types";

// Development only. Internal, so it runs only from the CLI with deployment access:
//   npx convex run seed:demoData
// It creates three demo neighbors (who can never sign in: their token identifiers
// match no Clerk session) and one overdue loan, so the daily reminder workflow
// has something to find without waiting for real dates to pass.

const DEMO_TOKEN_PREFIX = "demo|";

type DemoNeighborKey = "rosa" | "ben" | "ana";
type DemoToolKey = "drill" | "ladder" | "trimmer" | "tent" | "mixer";
type DemoIds = { users: Record<DemoNeighborKey, Id<"users">>; tools: Record<DemoToolKey, Id<"tools">> };

const DEMO_NEIGHBORS: Record<DemoNeighborKey, { name: string; email: string; trustedLender: boolean }> = {
  rosa: { name: "Rosa (demo)", email: "rosa.demo@example.com", trustedLender: true },
  ben: { name: "Ben (demo)", email: "ben.demo@example.com", trustedLender: false },
  ana: { name: "Ana (demo)", email: "ana.demo@example.com", trustedLender: false },
};

const DEMO_TOOLS: Record<DemoToolKey, ToolDetails & { owner: DemoNeighborKey }> = {
  drill: {
    owner: "rosa",
    name: "Cordless drill",
    category: "power_tools",
    condition: "good",
    description: "18V, two batteries and a bit set.",
  },
  ladder: {
    owner: "rosa",
    name: "Extension ladder",
    category: "ladders_and_moving",
    condition: "fair",
    description: "Reaches a two-storey gutter.",
  },
  trimmer: {
    owner: "rosa",
    name: "Hedge trimmer",
    category: "garden",
    condition: "like_new",
    description: "Electric, 60 cm blade.",
  },
  tent: {
    owner: "ben",
    name: "4-person tent",
    category: "camping",
    condition: "good",
    description: "Pitches in ten minutes. Footprint included.",
  },
  mixer: {
    owner: "ben",
    name: "Stand mixer",
    category: "kitchen",
    condition: "like_new",
    description: "With dough hook and whisk.",
  },
};

/** Offsets are days from today; the drill loan ended three days ago and was never returned. */
const DEMO_LOANS: Array<{
  tool: DemoToolKey;
  borrower: DemoNeighborKey;
  from: number;
  to: number;
  status: LoanStatus;
}> = [
  { tool: "drill", borrower: "ben", from: -7, to: -3, status: "approved" },
  { tool: "ladder", borrower: "ana", from: 5, to: 7, status: "requested" },
  { tool: "tent", borrower: "ana", from: -30, to: -27, status: "returned" },
];

export const demoData = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", `${DEMO_TOKEN_PREFIX}rosa`))
      .unique();
    if (existing) return "Demo data is already there.";
    const users = await insertNeighbors(ctx);
    const tools = await insertTools(ctx, users);
    await insertLoans(ctx, { users, tools }, todayUtc(Date.now()));
    return "Demo data created: 3 neighbors, 5 tools, 3 loans (1 overdue).";
  },
});

async function insertNeighbors(ctx: MutationCtx): Promise<DemoIds["users"]> {
  const insert = (key: DemoNeighborKey) =>
    ctx.db.insert("users", { ...DEMO_NEIGHBORS[key], tokenIdentifier: `${DEMO_TOKEN_PREFIX}${key}`, role: "user" });
  return { rosa: await insert("rosa"), ben: await insert("ben"), ana: await insert("ana") };
}

async function insertTools(ctx: MutationCtx, users: DemoIds["users"]): Promise<DemoIds["tools"]> {
  const insert = (key: DemoToolKey) => {
    const { owner, ...details } = DEMO_TOOLS[key];
    return ctx.db.insert("tools", { ...details, ownerId: users[owner], isListed: true });
  };
  return {
    drill: await insert("drill"),
    ladder: await insert("ladder"),
    trimmer: await insert("trimmer"),
    tent: await insert("tent"),
    mixer: await insert("mixer"),
  };
}

async function insertLoans(ctx: MutationCtx, ids: DemoIds, today: IsoDate): Promise<void> {
  const now = Date.now();
  for (const loan of DEMO_LOANS) {
    const tool = DEMO_TOOLS[loan.tool];
    await ctx.db.insert("loans", {
      toolId: ids.tools[loan.tool],
      toolName: tool.name,
      lenderId: ids.users[tool.owner],
      borrowerId: ids.users[loan.borrower],
      startDate: addDays(today, loan.from),
      endDate: addDays(today, loan.to),
      status: loan.status,
      requestedAt: now,
      updatedAt: now,
    });
  }
}

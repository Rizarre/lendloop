import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { todayUtc } from "./lib/dates/isoDates";
import { NotFoundError } from "./lib/errors/errors";
import { requireLoanParticipant, requireUser } from "./model/auth/authorization";
import { LOAN_LIST_LIMIT } from "./model/loans/constants";
import { createLoanRequest } from "./model/loans/loanRequests";
import { approveLoan, transitionLoan } from "./model/loans/loanTransitions";
import { toLoanViews } from "./model/loans/loanViews";

const loanIdArgs = { loanId: v.id("loans") };

export const request = mutation({
  args: { toolId: v.id("tools"), startDate: v.string(), endDate: v.string() },
  handler: async (ctx, { toolId, startDate, endDate }) => {
    const borrower = await requireUser(ctx);
    const tool = await ctx.db.get(toolId);
    if (!tool) throw new NotFoundError("Tool");
    return await createLoanRequest(ctx, borrower, tool, { startDate, endDate }, Date.now());
  },
});

export const approve = mutation({
  args: loanIdArgs,
  handler: async (ctx, { loanId }) => {
    const user = await requireUser(ctx);
    await approveLoan(ctx, await requireLoanParticipant(ctx, user, loanId), Date.now());
  },
});

export const decline = mutation({
  args: loanIdArgs,
  handler: async (ctx, { loanId }) => {
    const user = await requireUser(ctx);
    await transitionLoan(ctx, await requireLoanParticipant(ctx, user, loanId), "decline", Date.now());
  },
});

export const cancel = mutation({
  args: loanIdArgs,
  handler: async (ctx, { loanId }) => {
    const user = await requireUser(ctx);
    await transitionLoan(ctx, await requireLoanParticipant(ctx, user, loanId), "cancel", Date.now());
  },
});

export const markReturned = mutation({
  args: loanIdArgs,
  handler: async (ctx, { loanId }) => {
    const user = await requireUser(ctx);
    await transitionLoan(ctx, await requireLoanParticipant(ctx, user, loanId), "markReturned", Date.now());
  },
});

/** Loans where the caller is the borrower. */
export const listMyRequests = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const loans = await ctx.db
      .query("loans")
      .withIndex("by_borrower", (q) => q.eq("borrowerId", user._id))
      .order("desc")
      .take(LOAN_LIST_LIMIT);
    return await toLoanViews(ctx, loans, todayUtc(Date.now()));
  },
});

/** Loans on the caller's own tools. */
export const listIncoming = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const loans = await ctx.db
      .query("loans")
      .withIndex("by_lender", (q) => q.eq("lenderId", user._id))
      .order("desc")
      .take(LOAN_LIST_LIMIT);
    return await toLoanViews(ctx, loans, todayUtc(Date.now()));
  },
});

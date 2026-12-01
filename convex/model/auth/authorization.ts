import type { UserIdentity } from "convex/server";
import type { Doc, Id } from "../../_generated/dataModel";
import type { QueryCtx } from "../../_generated/server";
import {
  AccountNotReadyError,
  ForbiddenError,
  NotFoundError,
  NotSignedInError,
} from "../../lib/errors/errors";
import type { LoanParticipation } from "../loans/types";
import { findUserByToken } from "../users/users";

// Every public query and mutation starts with one of these. The role and the
// ownership checks read from the database on each call; nothing the client
// sends (or caches) is trusted for authorization.

export async function requireIdentity(ctx: QueryCtx): Promise<UserIdentity> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new NotSignedInError();
  return identity;
}

export async function requireUser(ctx: QueryCtx): Promise<Doc<"users">> {
  const identity = await requireIdentity(ctx);
  const user = await findUserByToken(ctx, identity.tokenIdentifier);
  if (!user) throw new AccountNotReadyError();
  return user;
}

export function isAdmin(user: Doc<"users">): boolean {
  return user.role === "admin";
}

export async function requireAdmin(ctx: QueryCtx): Promise<Doc<"users">> {
  const user = await requireUser(ctx);
  if (!isAdmin(user)) throw new ForbiddenError("Only admins can do that.");
  return user;
}

export async function requireToolOwner(
  ctx: QueryCtx,
  user: Doc<"users">,
  toolId: Id<"tools">,
): Promise<Doc<"tools">> {
  const tool = await ctx.db.get(toolId);
  if (!tool) throw new NotFoundError("Tool");
  if (tool.ownerId !== user._id) throw new ForbiddenError("You can only change your own listings.");
  return tool;
}

/**
 * Loans are private to their two participants, so anyone else gets "not found"
 * rather than "forbidden": the answer should not confirm the loan exists.
 */
export async function requireLoanParticipant(
  ctx: QueryCtx,
  user: Doc<"users">,
  loanId: Id<"loans">,
): Promise<LoanParticipation> {
  const loan = await ctx.db.get(loanId);
  if (loan?.lenderId === user._id) return { loan, party: "lender" };
  if (loan?.borrowerId === user._id) return { loan, party: "borrower" };
  throw new NotFoundError("Loan");
}

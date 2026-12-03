import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { automationKindValidator, automationStatusValidator } from "./model/automation/validators";
import { declineReasonValidator, loanStatusValidator } from "./model/loans/validators";
import { toolCategoryValidator, toolConditionValidator } from "./model/tools/validators";
import { userRoleValidator } from "./model/users/validators";

export default defineSchema({
  users: defineTable({
    // Clerk's stable "issuer|subject" pair; the only link between a Clerk session and this row.
    tokenIdentifier: v.string(),
    name: v.string(),
    // Kept only so notifications can reach the person; never returned to other users.
    email: v.optional(v.string()),
    role: userRoleValidator,
    trustedLender: v.boolean(),
  })
    .index("by_token", ["tokenIdentifier"])
    .index("by_email", ["email"]),

  tools: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
    category: toolCategoryValidator,
    condition: toolConditionValidator,
    description: v.string(),
    isListed: v.boolean(),
    // Shown to signed-in neighbors only; the public list never reads it.
    photoId: v.optional(v.id("_storage")),
  })
    .index("by_owner", ["ownerId"])
    .index("by_photo", ["photoId"])
    .index("by_listed_and_category", ["isListed", "category"]),

  loans: defineTable({
    toolId: v.id("tools"),
    // A snapshot of the name at request time, so loan history still reads correctly
    // after the listing is renamed or removed.
    toolName: v.string(),
    lenderId: v.id("users"),
    borrowerId: v.id("users"),
    startDate: v.string(),
    endDate: v.string(),
    status: loanStatusValidator,
    declineReason: v.optional(declineReasonValidator),
    requestedAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_tool_and_status", ["toolId", "status"])
    .index("by_borrower", ["borrowerId"])
    .index("by_lender", ["lenderId"])
    .index("by_status_and_end_date", ["status", "endDate"]),

  automationEvents: defineTable({
    loanId: v.id("loans"),
    kind: automationKindValidator,
    status: automationStatusValidator,
    // One row per logical event (a status change, or one day's reminder for one loan).
    // Retries update this row instead of adding new ones.
    idempotencyKey: v.string(),
    detail: v.string(),
    attempts: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_idempotency_key", ["idempotencyKey"])
    .index("by_loan", ["loanId"]),
});

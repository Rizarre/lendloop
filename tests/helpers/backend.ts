/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { vi } from "vitest";
import { api, internal } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import schema from "../../convex/schema";
import type { ToolDetails } from "../../convex/model/tools/types";

const modules = import.meta.glob("../../convex/**/*.*s");

/** Noon UTC, so "today" is 2026-12-01 everywhere in the tests. */
export const FIXED_NOW = new Date("2026-12-01T12:00:00.000Z");
export const TODAY = "2026-12-01";
export const TEST_WEBHOOK_URL = "https://n8n.test/webhook/lendloop-request";

export type TestBackend = ReturnType<typeof createTestBackend>;
export type SignedInClient = ReturnType<TestBackend["withIdentity"]>;

export function createTestBackend() {
  return convexTest(schema, modules);
}

/** A fresh secret per test run: real-looking, never written to a file. */
export function generateTestSecret(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function configureIntegration(secret: string): void {
  vi.stubEnv("LENDLOOP_WEBHOOK_SECRET", secret);
  vi.stubEnv("N8N_REQUEST_WEBHOOK_URL", TEST_WEBHOOK_URL);
}

/** Signs in as a neighbor and runs the same `users.store` call the app makes after sign-in. */
export async function signIn(backend: TestBackend, name: string): Promise<SignedInClient> {
  const slug = name.toLowerCase();
  const client = backend.withIdentity({ subject: slug, name, email: `${slug}@example.com` });
  await client.mutation(api.users.store, {});
  return client;
}

export async function signInAsAdmin(backend: TestBackend, name: string): Promise<SignedInClient> {
  const client = await signIn(backend, name);
  await backend.mutation(internal.users.setRole, { email: `${name.toLowerCase()}@example.com`, role: "admin" });
  return client;
}

export const DRILL: ToolDetails = {
  name: "Cordless drill",
  category: "power_tools",
  condition: "good",
  description: "18V with two batteries.",
};

export async function listTool(owner: SignedInClient, details: ToolDetails = DRILL): Promise<Id<"tools">> {
  return await owner.mutation(api.tools.create, details);
}

export async function requestLoan(
  borrower: SignedInClient,
  toolId: Id<"tools">,
  startDate: string,
  endDate: string,
): Promise<Id<"loans">> {
  return await borrower.mutation(api.loans.request, { toolId, startDate, endDate });
}

export async function getLoan(backend: TestBackend, loanId: Id<"loans">) {
  return await backend.run(async (ctx) => await ctx.db.get(loanId));
}

export async function listEvents(backend: TestBackend, loanId: Id<"loans">) {
  return await backend.run(
    async (ctx) =>
      await ctx.db
        .query("automationEvents")
        .withIndex("by_loan", (q) => q.eq("loanId", loanId))
        .collect(),
  );
}

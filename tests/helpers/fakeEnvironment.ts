import { vi } from "vitest";
import { FIXED_NOW } from "./backend";

export type FetchMock = ReturnType<typeof vi.fn<typeof fetch>>;

/**
 * Freezes the clock (so "today" is fixed and scheduled functions run only when
 * a test advances time) and replaces fetch, so no test can reach the network.
 */
export function useFakeEnvironment(): FetchMock {
  vi.useFakeTimers({ now: FIXED_NOW });
  const fetchMock = vi.fn<typeof fetch>(async () => new Response("accepted", { status: 202 }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

export function restoreEnvironment(): void {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
}

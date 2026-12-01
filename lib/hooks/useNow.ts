"use client";

import { useEffect, useState } from "react";

const DEFAULT_REFRESH_MS = 60_000;

/** The current time, refreshed every minute, so "2 minutes ago" labels stay true without a reload. */
export function useNow(refreshMs = DEFAULT_REFRESH_MS): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), refreshMs);
    return () => clearInterval(timer);
  }, [refreshMs]);
  return now;
}

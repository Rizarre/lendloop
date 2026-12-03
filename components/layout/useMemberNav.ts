"use client";

import type { Icon } from "@phosphor-icons/react";
import {
  HandArrowDownIcon,
  MagnifyingGlassIcon,
  ShieldCheckIcon,
  ToolboxIcon,
  TrayIcon,
} from "@phosphor-icons/react/ssr";
import { useQuery } from "convex/react";
import { usePathname } from "next/navigation";
import { api } from "@/convex/_generated/api";
import {
  ADMIN_NAV_ITEM,
  ADMIN_ROUTE,
  BROWSE_ROUTE,
  INCOMING_ROUTE,
  LISTINGS_ROUTE,
  MEMBER_NAV,
  REQUESTS_ROUTE,
} from "@/lib/navigation/routes";
import type { NavEntry } from "./types";

// Kept out of lib/navigation/routes.ts: the sign-in proxy imports that file and has no use for icons.
const NAV_ICONS: Record<string, Icon> = {
  [BROWSE_ROUTE]: MagnifyingGlassIcon,
  [LISTINGS_ROUTE]: ToolboxIcon,
  [REQUESTS_ROUTE]: HandArrowDownIcon,
  [INCOMING_ROUTE]: TrayIcon,
  [ADMIN_ROUTE]: ShieldCheckIcon,
};

/** The destinations for the signed-in neighbor, with the count of requests waiting for their answer. */
export function useMemberNav(): NavEntry[] {
  const pathname = usePathname();
  const me = useQuery(api.users.me);
  const incoming = useQuery(api.loans.listIncoming);
  const waitingCount = incoming?.filter((loan) => loan.status === "requested").length ?? 0;
  // Showing the link is a convenience; the admin functions check the role themselves.
  const items = me?.role === "admin" ? [...MEMBER_NAV, ADMIN_NAV_ITEM] : MEMBER_NAV;
  return items.map((item) => ({
    ...item,
    icon: NAV_ICONS[item.href],
    isCurrent: pathname === item.href,
    waitingCount: item.href === INCOMING_ROUTE ? waitingCount : 0,
  }));
}

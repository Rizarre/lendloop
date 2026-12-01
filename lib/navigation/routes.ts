import type { NavItem } from "./types";

export const MEMBER_NAV: readonly NavItem[] = [
  { href: "/tools", label: "All tools" },
  { href: "/listings", label: "My listings" },
  { href: "/requests", label: "My requests" },
  { href: "/incoming", label: "Incoming requests" },
];

export const ADMIN_NAV_ITEM: NavItem = { href: "/admin", label: "Admin" };

/** Pages that need a Clerk session. The proxy redirects signed-out visitors to sign in. */
export const MEMBER_ROUTE_PATTERNS = ["/tools(.*)", "/listings(.*)", "/requests(.*)", "/incoming(.*)", "/admin(.*)"];

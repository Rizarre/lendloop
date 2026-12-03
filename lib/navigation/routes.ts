import type { NavItem } from "./types";

export const BROWSE_ROUTE = "/tools";
export const LISTINGS_ROUTE = "/listings";
export const REQUESTS_ROUTE = "/requests";
export const INCOMING_ROUTE = "/incoming";
export const ADMIN_ROUTE = "/admin";

export const MEMBER_NAV: readonly NavItem[] = [
  { href: BROWSE_ROUTE, label: "Browse tools", shortLabel: "Browse" },
  { href: LISTINGS_ROUTE, label: "My listings", shortLabel: "Listings" },
  { href: REQUESTS_ROUTE, label: "My requests", shortLabel: "Requests" },
  { href: INCOMING_ROUTE, label: "Incoming requests", shortLabel: "Incoming" },
];

export const ADMIN_NAV_ITEM: NavItem = { href: ADMIN_ROUTE, label: "Admin", shortLabel: "Admin" };

/** Pages that need a Clerk session. The proxy redirects signed-out visitors to sign in. */
export const MEMBER_ROUTE_PATTERNS = ["/tools(.*)", "/listings(.*)", "/requests(.*)", "/incoming(.*)", "/admin(.*)"];

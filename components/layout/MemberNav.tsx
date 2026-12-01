"use client";

import { useQuery } from "convex/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { ADMIN_NAV_ITEM, MEMBER_NAV } from "@/lib/navigation/routes";

export function MemberNav() {
  const pathname = usePathname();
  const me = useQuery(api.users.me);
  // Showing the link is a convenience; the admin functions check the role themselves.
  const items = me?.role === "admin" ? [...MEMBER_NAV, ADMIN_NAV_ITEM] : MEMBER_NAV;
  return (
    <nav aria-label="Sections" className="-mx-4 mb-6 overflow-x-auto px-4">
      <ul className="flex gap-1 border-b border-stone-200">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className="block whitespace-nowrap border-b-2 border-transparent px-3 py-2 text-sm font-medium text-stone-600 hover:text-stone-900 aria-[current=page]:border-brand-700 aria-[current=page]:text-stone-900"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

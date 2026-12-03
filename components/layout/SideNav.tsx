"use client";

import { UserButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import Link from "next/link";
import { api } from "@/convex/_generated/api";
import { BROWSE_ROUTE } from "@/lib/navigation/routes";
import { BrandMark } from "./BrandMark";
import type { NavEntry } from "./types";
import { useMemberNav } from "./useMemberNav";

/** The rail on wide screens. Phones get `MobileTabBar` instead. */
export function SideNav() {
  const entries = useMemberNav();
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-forest-950 px-4 py-6 lg:flex">
      <div className="px-2">
        <BrandMark tone="onDark" href={BROWSE_ROUTE} />
      </div>
      <nav aria-label="Sections" className="mt-8 flex-1">
        <ul className="flex flex-col gap-1">
          {entries.map((entry) => (
            <li key={entry.href}>
              <SideNavLink entry={entry} />
            </li>
          ))}
        </ul>
      </nav>
      <SignedInNeighbor />
    </aside>
  );
}

function SideNavLink({ entry }: { entry: NavEntry }) {
  const NavIcon = entry.icon;
  return (
    <Link
      href={entry.href}
      aria-current={entry.isCurrent ? "page" : undefined}
      className="flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-medium text-forest-200 outline-white transition-colors hover:bg-white/8 hover:text-white aria-[current=page]:bg-white/12 aria-[current=page]:font-semibold aria-[current=page]:text-white"
    >
      <NavIcon aria-hidden weight={entry.isCurrent ? "fill" : "regular"} className="size-5 shrink-0" />
      <span className="flex-1">{entry.label}</span>
      {entry.waitingCount > 0 && (
        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-amber-300 px-1.5 text-xs font-bold text-forest-950 tabular-nums">
          {entry.waitingCount}
          <span className="sr-only"> waiting for your answer</span>
        </span>
      )}
    </Link>
  );
}

function SignedInNeighbor() {
  const me = useQuery(api.users.me);
  return (
    <div className="flex items-center gap-3 border-t border-white/10 px-2 pt-4">
      <UserButton />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-white">{me?.name}</p>
        <p className="text-xs text-forest-300">{me?.role === "admin" ? "Admin" : "Neighbor"}</p>
      </div>
    </div>
  );
}

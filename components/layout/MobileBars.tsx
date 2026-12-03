"use client";

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { BROWSE_ROUTE } from "@/lib/navigation/routes";
import { BrandMark } from "./BrandMark";
import type { NavEntry } from "./types";
import { useMemberNav } from "./useMemberNav";

export function MobileTopBar() {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between bg-forest-950 px-4 py-3 lg:hidden">
      <BrandMark tone="onDark" href={BROWSE_ROUTE} />
      <UserButton />
    </header>
  );
}

/** The same destinations as the rail, within reach of a thumb. */
export function MobileTabBar() {
  const entries = useMemberNav();
  return (
    <nav
      aria-label="Sections"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto flex max-w-xl">
        {entries.map((entry) => (
          <li key={entry.href} className="flex-1">
            <TabLink entry={entry} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function TabLink({ entry }: { entry: NavEntry }) {
  const NavIcon = entry.icon;
  return (
    <Link
      href={entry.href}
      aria-current={entry.isCurrent ? "page" : undefined}
      className="flex flex-col items-center gap-0.5 px-1 pb-2 pt-2.5 text-[0.7rem] font-medium text-ink-subtle -outline-offset-2 aria-[current=page]:font-semibold aria-[current=page]:text-forest-700"
    >
      <span className="relative">
        <NavIcon aria-hidden weight={entry.isCurrent ? "fill" : "regular"} className="size-6" />
        {entry.waitingCount > 0 && (
          <span className="absolute -right-2 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-amber-300 px-1 text-[0.65rem] font-bold text-forest-950 tabular-nums">
            {entry.waitingCount}
            <span className="sr-only"> waiting for your answer</span>
          </span>
        )}
      </span>
      {entry.shortLabel}
    </Link>
  );
}

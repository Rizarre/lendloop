import type { ReactNode } from "react";
import { MobileTabBar, MobileTopBar } from "./MobileBars";
import { SideNav } from "./SideNav";

/** The frame every member page sits in: a rail on wide screens, top and tab bars on phones. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="lg:pl-64">
      <SideNav />
      <MobileTopBar />
      <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-16 lg:pt-10">{children}</main>
      <MobileTabBar />
    </div>
  );
}

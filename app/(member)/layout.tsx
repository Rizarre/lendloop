import type { ReactNode } from "react";
import { AccountGate } from "@/components/auth/AccountGate";
import { AppShell } from "@/components/layout/AppShell";

// The gate sits outside the frame: the rail reads the neighbor's requests, which needs their account to exist.
export default function MemberLayout({ children }: { children: ReactNode }) {
  return (
    <AccountGate>
      <AppShell>{children}</AppShell>
    </AccountGate>
  );
}

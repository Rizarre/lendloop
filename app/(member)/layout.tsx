import type { ReactNode } from "react";
import { AccountGate } from "@/components/auth/AccountGate";
import { MemberNav } from "@/components/layout/MemberNav";

export default function MemberLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <MemberNav />
      <AccountGate>{children}</AccountGate>
    </main>
  );
}

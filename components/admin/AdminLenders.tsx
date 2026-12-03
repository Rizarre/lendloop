"use client";

import { useMutation, useQuery } from "convex/react";
import { TrustedLenderBadge } from "@/components/tools/TrustedLenderBadge";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ErrorNotice, LoadingState } from "@/components/ui/StatusMessages";
import { api } from "@/convex/_generated/api";
import type { AdminUserView } from "@/convex/model/users/types";
import { usePendingAction } from "@/lib/hooks/usePendingAction";
import { AdminSection, ROW_CLASSES } from "./AdminSection";

export function AdminLenders() {
  const users = useQuery(api.admin.listUsers);
  return (
    <AdminSection title="Neighbors" count={users?.length}>
      {users === undefined && <LoadingState />}
      <ul>
        {users?.map((user) => (
          <NeighborRow key={user._id} user={user} />
        ))}
      </ul>
    </AdminSection>
  );
}

function NeighborRow({ user }: { user: AdminUserView }) {
  const setTrusted = usePendingAction(useMutation(api.admin.setTrustedLender));
  return (
    <li className={ROW_CLASSES}>
      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={user.name} size="medium" />
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 font-semibold">
            {user.name} {user.role === "admin" && <Badge tone="info">Admin</Badge>}
            {user.trustedLender && <TrustedLenderBadge />}
          </p>
          <p className="text-sm text-ink-muted">
            {user.listingCount} listing{user.listingCount === 1 ? "" : "s"}
          </p>
          {setTrusted.error && <ErrorNotice message={setTrusted.error} />}
        </div>
      </div>
      <Button
        variant="secondary"
        isPending={setTrusted.isPending}
        onClick={() => setTrusted.run({ userId: user._id, trusted: !user.trustedLender })}
      >
        {user.trustedLender ? "Remove Trusted Lender" : "Mark as Trusted Lender"}
      </Button>
    </li>
  );
}

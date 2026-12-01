"use client";

import { useMutation } from "convex/react";
import type { FunctionReference } from "convex/server";
import { Button, type ButtonVariant } from "@/components/ui/Button";
import { ErrorNotice } from "@/components/ui/StatusMessages";
import type { Id } from "@/convex/_generated/dataModel";
import { usePendingAction } from "@/lib/hooks/usePendingAction";

export type LoanMutation = FunctionReference<"mutation", "public", { loanId: Id<"loans"> }>;

interface LoanActionButtonProps {
  loanId: Id<"loans">;
  mutation: LoanMutation;
  label: string;
  variant?: ButtonVariant;
}

/** One button per loan action. The server re-checks the state machine, so a stale button only shows its error. */
export function LoanActionButton({ loanId, mutation, label, variant = "secondary" }: LoanActionButtonProps) {
  const action = usePendingAction(useMutation(mutation));
  return (
    <span className="inline-flex flex-col gap-2">
      <Button variant={variant} isPending={action.isPending} onClick={() => action.run({ loanId })}>
        {label}
      </Button>
      {action.error && <ErrorNotice message={action.error} />}
    </span>
  );
}

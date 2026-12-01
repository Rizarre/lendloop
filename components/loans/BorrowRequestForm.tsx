"use client";

import { useMutation } from "convex/react";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { FormField, INPUT_CLASSES } from "@/components/ui/FormField";
import { ErrorNotice } from "@/components/ui/StatusMessages";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { localToday } from "@/lib/format/dates";
import { usePendingAction } from "@/lib/hooks/usePendingAction";

interface BorrowRequestFormProps {
  toolId: Id<"tools">;
  lenderName: string;
  onDone: () => void;
}

export function BorrowRequestForm({ toolId, lenderName, onDone }: BorrowRequestFormProps) {
  const [today] = useState(() => localToday(Date.now()));
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const requestLoan = usePendingAction(useMutation(api.loans.request));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await requestLoan.run({ toolId, startDate, endDate })) onDone();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-lg bg-stone-50 p-3">
      <div className="grid grid-cols-2 gap-3">
        <FormField label="From" htmlFor={`start-${toolId}`}>
          <input
            id={`start-${toolId}`}
            type="date"
            required
            min={today}
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            className={INPUT_CLASSES}
          />
        </FormField>
        <FormField label="Until" htmlFor={`end-${toolId}`}>
          <input
            id={`end-${toolId}`}
            type="date"
            required
            min={startDate}
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            className={INPUT_CLASSES}
          />
        </FormField>
      </div>
      {requestLoan.error && <ErrorNotice message={requestLoan.error} />}
      <div className="flex gap-2">
        <Button type="submit" isPending={requestLoan.isPending}>
          Ask {lenderName}
        </Button>
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

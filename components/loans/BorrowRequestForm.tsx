"use client";

import { CheckCircleIcon } from "@phosphor-icons/react/ssr";
import { useMutation } from "convex/react";
import { type FormEvent, useId, useMemo, useState } from "react";
import { AvailabilityStrip } from "@/components/tools/AvailabilityStrip";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { FormField, INPUT_CLASSES } from "@/components/ui/FormField";
import { ErrorNotice } from "@/components/ui/StatusMessages";
import { api } from "@/convex/_generated/api";
import type { BrowseToolView } from "@/convex/model/tools/types";
import { formatDateRange, localToday } from "@/lib/format/dates";
import { usePendingAction } from "@/lib/hooks/usePendingAction";
import { REQUESTS_ROUTE } from "@/lib/navigation/routes";
import { buildCalendarDays, selectionIsBooked } from "@/lib/tools/availabilityCalendar";
import { AVAILABILITY_CALENDAR_DAYS } from "@/lib/tools/browseOptions";

interface BorrowRequestFormProps {
  tool: Pick<BrowseToolView, "_id" | "owner" | "bookedRanges">;
  onDone: () => void;
}

export function BorrowRequestForm({ tool, onDone }: BorrowRequestFormProps) {
  const fieldId = useId();
  const [today] = useState(() => localToday(Date.now()));
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [isSent, setIsSent] = useState(false);
  const requestLoan = usePendingAction(useMutation(api.loans.request));
  const days = useMemo(
    () =>
      buildCalendarDays({
        today,
        dayCount: AVAILABILITY_CALENDAR_DAYS,
        bookedRanges: tool.bookedRanges,
        selection: { startDate, endDate },
      }),
    [today, tool.bookedRanges, startDate, endDate],
  );
  // Only a hint for the weeks drawn here; the server checks every request against every approved loan.
  const clashesWithBooking = selectionIsBooked(days);

  function changeStartDate(value: string) {
    setStartDate(value);
    if (endDate < value) setEndDate(value);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await requestLoan.run({ toolId: tool._id, startDate, endDate })) setIsSent(true);
  }

  if (isSent)
    return <RequestSent lenderName={tool.owner.name} dates={formatDateRange(startDate, endDate)} onDone={onDone} />;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <AvailabilityStrip days={days} />
      <div className="grid grid-cols-2 gap-3">
        <FormField label="From" htmlFor={`${fieldId}-start`}>
          <input
            id={`${fieldId}-start`}
            type="date"
            required
            min={today}
            value={startDate}
            onChange={(event) => changeStartDate(event.target.value)}
            className={INPUT_CLASSES}
          />
        </FormField>
        <FormField label="Until" htmlFor={`${fieldId}-end`}>
          <input
            id={`${fieldId}-end`}
            type="date"
            required
            min={startDate}
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            className={INPUT_CLASSES}
          />
        </FormField>
      </div>
      {clashesWithBooking && !requestLoan.error && (
        <p role="status" className="text-sm font-medium text-red-700">
          Those dates include a day that is already booked. Pick dates clear of the marked days.
        </p>
      )}
      {requestLoan.error && <ErrorNotice message={requestLoan.error} />}
      <Button type="submit" isPending={requestLoan.isPending} disabled={clashesWithBooking} className="w-full py-3">
        Ask {tool.owner.name}
      </Button>
    </form>
  );
}

function RequestSent({ lenderName, dates, onDone }: { lenderName: string; dates: string; onDone: () => void }) {
  return (
    <div role="status" className="flex flex-col gap-4 rounded-2xl bg-forest-50 p-5">
      <div className="flex items-start gap-3">
        <CheckCircleIcon aria-hidden weight="fill" className="mt-0.5 size-6 shrink-0 text-forest-600" />
        <div>
          <p className="font-semibold text-ink">Request sent for {dates}</p>
          <p className="mt-1 text-sm text-ink-muted">{lenderName} gets a notification and can approve or decline.</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <ButtonLink href={REQUESTS_ROUTE}>See my requests</ButtonLink>
        <Button variant="ghost" onClick={onDone}>
          Keep browsing
        </Button>
      </div>
    </div>
  );
}

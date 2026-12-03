import { formatDayOfMonth, formatWeekdayInitial } from "@/lib/format/dates";
import type { CalendarDay } from "@/lib/tools/types";

const DAYS_PER_ROW = 7;

/**
 * The next four weeks, one cell per day: booked days are marked, and the dates
 * in the request form light up, turning red where the two meet. It repeats in
 * a picture what the "Booked" sentence and the form already say, so it is
 * hidden from screen readers.
 */
export function AvailabilityStrip({ days }: { days: CalendarDay[] }) {
  return (
    <div aria-hidden>
      <ol className="grid gap-1" style={{ gridTemplateColumns: `repeat(${DAYS_PER_ROW}, minmax(0, 1fr))` }}>
        {days.map((day) => (
          <li
            key={day.date}
            className={`flex flex-col items-center rounded-lg py-1 text-xs tabular-nums ${dayClasses(day)}`}
          >
            <span className="text-[0.65rem] opacity-75">{formatWeekdayInitial(day.date)}</span>
            <span className="font-semibold">{formatDayOfMonth(day.date)}</span>
          </li>
        ))}
      </ol>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
        <LegendItem swatchClasses="bg-amber-200" label="Booked" />
        <LegendItem swatchClasses="bg-forest-700" label="Your dates" />
        <LegendItem swatchClasses="ring-2 ring-inset ring-forest-600" label="Today" />
      </ul>
    </div>
  );
}

function LegendItem({ swatchClasses, label }: { swatchClasses: string; label: string }) {
  return (
    <li className="flex items-center gap-1.5">
      <span className={`size-3 rounded-sm ${swatchClasses}`} />
      {label}
    </li>
  );
}

function dayClasses(day: CalendarDay): string {
  const todayRing = day.isToday ? "ring-2 ring-inset ring-forest-600" : "";
  if (day.isBooked && day.isSelected) return "bg-red-600 text-white";
  if (day.isSelected) return "bg-forest-700 text-white";
  if (day.isBooked) return `bg-amber-200 text-amber-950 ${todayRing}`;
  return `bg-canvas text-ink-muted ${todayRing}`;
}

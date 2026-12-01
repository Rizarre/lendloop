/** A calendar date in UTC, formatted `YYYY-MM-DD`. Sorting these strings sorts the dates. */
export type IsoDate = string;

/** An inclusive range of calendar days. */
export interface DateRange {
  startDate: IsoDate;
  endDate: IsoDate;
}

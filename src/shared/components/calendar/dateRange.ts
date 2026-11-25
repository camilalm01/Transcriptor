export interface DateRange {
  startDate: Date | null;
  endDate: Date | null;
}

export const EMPTY_RANGE: DateRange = { startDate: null, endDate: null };

/** ¿`date` cae dentro del rango, contando el día de inicio y el de fin completos? */
export function isDateInRange(date: Date, { startDate, endDate }: DateRange): boolean {
  if (!startDate || !endDate) return true;

  const start = new Date(startDate).setHours(0, 0, 0, 0);
  const end = new Date(endDate).setHours(23, 59, 59, 999);
  const time = new Date(date).setHours(0, 0, 0, 0);

  return time >= start && time <= end;
}

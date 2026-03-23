import { format } from "date-fns";

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function todayLocal(): string {
  return format(new Date(), "yyyy-MM-dd");
}

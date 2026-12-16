import type { AvailabilityWindow, Booking, BookingStatus, TimeRange } from "./api";

const timeZone = "Europe/Berlin";

const euro = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
const upToThreeDecimals = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 3 });
const oneDecimal = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dateFormat = new Intl.DateTimeFormat("de-DE", {
  timeZone,
  weekday: "short",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("de-DE", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

const weekdays = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

const statusLabels: Record<BookingStatus, string> = {
  booked: "gebucht",
  cancelled: "storniert",
  completed: "abgeschlossen",
};

export function money(cents: number): string {
  return euro.format(cents / 100);
}

export function perKwh(cents: number): string {
  return `${money(cents)}/kWh`;
}

export function perMinute(cents: number): string {
  return `${money(cents)}/min`;
}

export function kwh(value: number): string {
  return upToThreeDecimals.format(value);
}

export function kilometers(value: number): string {
  return `${oneDecimal.format(value)} km`;
}

export function kilowatts(value: number): string {
  return `${value} kW`;
}

export function plugName(plug: string): string {
  return plug === "type2" ? "Typ 2" : plug;
}

export function weekdayName(weekday: number): string {
  return weekdays[weekday - 1];
}

export function statusLabel(status: BookingStatus): string {
  return statusLabels[status];
}

function dateOf(instant: string | number): string {
  return dateFormat.format(new Date(instant));
}

function timeOf(instant: string): string {
  return timeFormat.format(new Date(instant));
}

export function timesOfDay({ start, end }: TimeRange, dayEnd: string): string {
  return `${timeOf(start)}–${end === dayEnd ? "24:00" : timeOf(end)} Uhr`;
}

export function dateAndTimes({ start, end }: TimeRange): string {
  const startDate = dateOf(start);
  const endsAtMidnightOfStartDate = timeOf(end) === "00:00" && dateOf(Date.parse(end) - 1) === startDate;
  if (endsAtMidnightOfStartDate) return `${startDate}, ${timeOf(start)}–24:00 Uhr`;
  if (dateOf(end) === startDate) return `${startDate}, ${timeOf(start)}–${timeOf(end)} Uhr`;
  return `${startDate}, ${timeOf(start)} Uhr – ${dateOf(end)}, ${timeOf(end)} Uhr`;
}

export type AmountParts = { lead: string; amount: string; trail: string; isSentence: boolean };

export function driverAmount(booking: Booking): AmountParts {
  const { completion } = booking;
  if (booking.status === "completed" && completion) {
    return {
      lead: "",
      amount: money(completion.totalCents),
      trail: `(Laden ${money(completion.chargingPriceCents)} + Standgebühr ${money(completion.idleFeeCents)})`,
      isSentence: false,
    };
  }
  return bookedOrCancelledAmount(booking);
}

export function hostAmount(booking: Booking): AmountParts {
  const { completion } = booking;
  if (booking.status === "completed" && completion) {
    return {
      lead: "Auszahlung",
      amount: money(completion.payoutCents),
      trail: `(Laden ${money(completion.chargingPriceCents)} + Standgebühr ${money(completion.idleFeeCents)} − Plattformgebühr ${money(completion.platformFeeCents)})`,
      isSentence: false,
    };
  }
  return bookedOrCancelledAmount(booking);
}

function bookedOrCancelledAmount(booking: Booking): AmountParts {
  if (booking.status === "cancelled") {
    const amount = booking.cancellationFeeCents ? `Stornogebühr ${money(booking.cancellationFeeCents)}` : "kostenlos storniert";
    return { lead: "", amount, trail: "", isSentence: true };
  }
  return { lead: "voraussichtlich", amount: money(booking.pricePreviewCents), trail: "", isSentence: false };
}

export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter((word) => word !== "");
  if (words.length === 0) return "";
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return `${first}${last}`.toUpperCase();
}

export function andList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} und ${items[items.length - 1]}`;
}

export function windowsText(windows: { start: string; end: string }[]): string {
  const byStart = [...windows].sort((a, b) => a.start.localeCompare(b.start));
  return andList(byStart.map((window) => `${window.start}–${window.end}`));
}

export type WeekdayWindows = { weekday: number; windows: { start: string; end: string }[]; text: string };

export function windowsByWeekday(availability: AvailabilityWindow[]): WeekdayWindows[] {
  const days: WeekdayWindows[] = [];
  for (let weekday = 1; weekday <= 7; weekday++) {
    const windows = availability.filter((window) => window.weekday === weekday);
    if (windows.length > 0) days.push({ weekday, windows, text: windowsText(windows) });
  }
  return days;
}

export function availabilityLine(availability: AvailabilityWindow[]): string {
  const days = windowsByWeekday(availability);
  if (days.length === 0) return "";
  const groups = new Map<string, number[]>();
  for (const day of days) groups.set(day.text, [...(groups.get(day.text) ?? []), day.weekday]);
  if (groups.size === 1 && days.length === 7) return `Täglich ${days[0].text}`;
  return Array.from(groups, ([text, weekdays]) => `${weekdaysText(weekdays)} ${text}`).join(", ");
}

function weekdaysText(weekdays: number[]): string {
  const runs: number[][] = [];
  for (const weekday of weekdays) {
    const run = runs[runs.length - 1];
    if (run && run[run.length - 1] === weekday - 1) run.push(weekday);
    else runs.push([weekday]);
  }
  const parts = runs.flatMap((run) =>
    run.length >= 3 ? [`${weekdayName(run[0])}–${weekdayName(run[run.length - 1])}`] : run.map(weekdayName),
  );
  return andList(parts);
}

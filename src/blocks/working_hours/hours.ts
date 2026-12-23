import { type Day, DAY_LABELS, DAYS, istanbulNow } from "@/lib/week";

/** null = kapalı. Kapanış açılıştan küçükse gece yarısını geçiyor demektir. */
export type WeekHours = Record<Day, { open: string; close: string } | null>;

const MINUTES_PER_DAY = 24 * 60;

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

export type OpenStatus =
  | { isOpen: true; closes: string }
  | { isOpen: false; opens: { day: string | null; time: string } | null };

export function getOpenStatus(week: WeekHours, now: Date): OpenStatus {
  const { day, minutes } = istanbulNow(now);

  // Dün açılıp gece yarısını geçen mesai de sayılır.
  for (const offset of [0, -1]) {
    const hours = week[DAYS[(day + offset + 7) % 7]!];
    if (!hours) continue;
    const open = toMinutes(hours.open);
    let close = toMinutes(hours.close);
    if (close <= open) close += MINUTES_PER_DAY;
    const current = minutes - offset * MINUTES_PER_DAY;
    if (current >= open && current < close) return { isOpen: true, closes: hours.close };
  }

  for (let ahead = 0; ahead <= 7; ahead++) {
    const key = DAYS[(day + ahead) % 7]!;
    const hours = week[key];
    if (!hours || (ahead === 0 && toMinutes(hours.open) <= minutes)) continue;
    return { isOpen: false, opens: { day: ahead === 0 ? null : DAY_LABELS[key], time: hours.open } };
  }
  return { isOpen: false, opens: null };
}

/** Saatleri aynı olan ardışık günleri birleştirir: "Pazartesi – Cuma". */
export function groupDays(week: WeekHours): { label: string; hours: string }[] {
  const groups: { first: Day; last: Day; hours: string }[] = [];
  for (const day of DAYS) {
    const value = week[day];
    const hours = value ? `${value.open} – ${value.close}` : "Kapalı";
    const previous = groups.at(-1);
    if (previous?.hours === hours) previous.last = day;
    else groups.push({ first: day, last: day, hours });
  }
  return groups.map(({ first, last, hours }) => ({
    label: first === last ? DAY_LABELS[first] : `${DAY_LABELS[first]} – ${DAY_LABELS[last]}`,
    hours,
  }));
}

// Tarayıcıya giden kod da buradan okur, bu dosya Zod kullanmaz.
export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Day = (typeof DAYS)[number];

export const DAY_LABELS: Record<Day, string> = {
  mon: "Pazartesi", tue: "Salı", wed: "Çarşamba", thu: "Perşembe", fri: "Cuma", sat: "Cumartesi", sun: "Pazar",
};
export const SHORT_DAY_LABELS: Record<Day, string> = {
  mon: "Pzt", tue: "Sal", wed: "Çar", thu: "Per", fri: "Cum", sat: "Cmt", sun: "Paz",
};

/** "09:30" */
export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Ziyaretçi nerede olursa olsun Türkiye saatine göre. `day`, DAYS içindeki sıradır. */
export function istanbulNow(now: Date): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Istanbul", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    day: DAYS.indexOf(part("weekday").toLowerCase() as Day),
    minutes: Number(part("hour")) * 60 + Number(part("minute")),
  };
}

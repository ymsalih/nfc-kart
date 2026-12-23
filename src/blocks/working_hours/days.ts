// Tarayıcıya giden kod buradan okur: şema dosyası Zod'u da (32 KB) pakete sokar.
export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Day = (typeof DAYS)[number];

export const DAY_LABELS: Record<Day, string> = {
  mon: "Pazartesi", tue: "Salı", wed: "Çarşamba", thu: "Perşembe", fri: "Cuma", sat: "Cumartesi", sun: "Pazar",
};

/** null = kapalı. Kapanış açılıştan küçükse gece yarısını geçiyor demektir. */
export type WeekHours = Record<Day, { open: string; close: string } | null>;

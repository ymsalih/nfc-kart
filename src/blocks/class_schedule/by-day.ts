import { type Day, DAYS } from "@/lib/week";
import type { ClassScheduleData } from "./schema";

export interface Lesson {
  name: string;
  /** "19:00 – 20:00" */
  time: string;
  trainer: string;
}

/** Her günün dersleri, başlangıç saatine göre. */
export function lessonsByDay({ classes }: ClassScheduleData): Record<Day, Lesson[]> {
  const sorted = classes.toSorted((a, b) => a.start.localeCompare(b.start));
  return Object.fromEntries(DAYS.map((day) => [
    day,
    sorted.filter(({ days }) => days.includes(day)).map(({ name, start, end, trainer }) => ({
      name, trainer, time: end ? `${start} – ${end}` : start,
    })),
  ])) as Record<Day, Lesson[]>;
}

import { z } from "zod";
import { TIME_PATTERN } from "@/lib/week";

const time = z.string().regex(TIME_PATTERN);
const hours = z.object({ open: time, close: time }).nullable();

export const workingHoursSchema = z.object({
  days: z.object({ mon: hours, tue: hours, wed: hours, thu: hours, fri: hours, sat: hours, sun: hours }),
});
export type WorkingHoursData = z.infer<typeof workingHoursSchema>;

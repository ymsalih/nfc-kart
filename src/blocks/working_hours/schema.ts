import { z } from "zod";

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const hours = z.object({ open: time, close: time }).nullable();

export const workingHoursSchema = z.object({
  days: z.object({ mon: hours, tue: hours, wed: hours, thu: hours, fri: hours, sat: hours, sun: hours }),
});
export type WorkingHoursData = z.infer<typeof workingHoursSchema>;

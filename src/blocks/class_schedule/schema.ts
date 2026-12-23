import { z } from "zod";
import { DAYS, TIME_PATTERN } from "@/lib/week";

export const classScheduleSchema = z.object({
  classes: z.array(z.object({
    name: z.string().trim().min(1, "Dersin adını yazın.").max(60),
    /** Aynı ders haftada birkaç gün olabilir. */
    days: z.array(z.enum(DAYS)).min(1, "En az bir gün seçin.").max(7),
    start: z.string().regex(TIME_PATTERN, "Başlangıç saatini yazın."),
    end: z.string().regex(TIME_PATTERN).nullable(),
    trainer: z.string().trim().max(60),
  })).max(60),
});
export type ClassScheduleData = z.infer<typeof classScheduleSchema>;

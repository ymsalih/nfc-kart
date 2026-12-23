import { z } from "zod";

/** Metinleri sektör belirler, kart sahibi yalnızca açıp kapatır ve yerini değiştirir. */
export const leadFormSchema = z.object({});
export type LeadFormData = z.infer<typeof leadFormSchema>;

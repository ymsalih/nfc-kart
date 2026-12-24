import { z } from "zod";

export const MAX_ITEMS = 6;

const items = z.array(z.object({
  place: z.string().trim().min(1, "Adını yazın.").max(120),
  /** İşteki görev ya da okuldaki bölüm. */
  detail: z.string().trim().max(120),
  years: z.string().trim().max(40),
})).max(MAX_ITEMS);

export const careerSchema = z.object({ jobs: items, schools: items });
export type CareerData = z.infer<typeof careerSchema>;

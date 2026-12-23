import { z } from "zod";

export const campaignSchema = z.object({
  title: z.string().trim().max(80),
  text: z.string().trim().max(240),
  /** Son geçerli gün (dahil). Boşsa süresiz. */
  endsOn: z.iso.date().nullable(),
});
export type CampaignData = z.infer<typeof campaignSchema>;

/** Türkiye yıl boyu UTC+3'tür. Son günün bitimine kadar gösterilir. */
export function campaignEnd(endsOn: string): Date {
  return new Date(`${endsOn}T23:59:59+03:00`);
}

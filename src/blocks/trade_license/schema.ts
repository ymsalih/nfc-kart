import { z } from "zod";

export const tradeLicenseSchema = z.object({
  number: z.string().trim().max(30),
  businessName: z.string().trim().max(160),
});
export type TradeLicenseData = z.infer<typeof tradeLicenseSchema>;

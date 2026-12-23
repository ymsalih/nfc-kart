import { z } from "zod";

export const packagesSchema = z.object({
  items: z.array(z.object({
    name: z.string().trim().min(1, "Paketin adını yazın.").max(60),
    /** "3 ay", "10 seans" gibi serbest yazı. */
    duration: z.string().trim().max(40),
    /** Türk lirası, kuruşsuz. */
    price: z.number().int().min(0).max(1_000_000).nullable(),
    /** Her satır ayrı madde olur. */
    details: z.string().trim().max(400),
  })).max(8),
});
export type PackagesData = z.infer<typeof packagesSchema>;

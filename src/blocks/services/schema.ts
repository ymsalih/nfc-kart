import { z } from "zod";

const service = z.object({
  name: z.string().trim().min(1, "Hizmetin adını yazın.").max(60),
  /** Aynı kategoridekiler tek başlık altında toplanır. */
  category: z.string().trim().max(40),
  minutes: z.number().int().min(1).max(1440).nullable(),
  /** Türk lirası, kuruşsuz. */
  price: z.number().int().min(0).max(1_000_000).nullable(),
});

export const servicesSchema = z.object({ items: z.array(service).max(40) });
export type ServicesData = z.infer<typeof servicesSchema>;
export type Service = ServicesData["items"][number];

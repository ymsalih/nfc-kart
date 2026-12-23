import { z } from "zod";
import { httpsUrl } from "@/lib/url";

export const catalogSchema = z.object({
  items: z.array(z.object({
    name: z.string().trim().min(1, "Ürünün adını yazın.").max(60),
    /** Aynı kategoridekiler tek başlık altında toplanır. */
    category: z.string().trim().max(40),
    /** Bir kolideki adet. */
    packSize: z.number().int().min(1).max(100_000).nullable(),
    /** "2 koli", "100 adet" gibi serbest yazı. */
    minOrder: z.string().trim().max(20),
    /** Bir adedin fiyatı, Türk lirası. */
    price: z.number().min(0).max(1_000_000).multipleOf(0.01).nullable(),
  })).max(50),
  catalogUrl: httpsUrl.nullable(),
});
export type CatalogData = z.infer<typeof catalogSchema>;

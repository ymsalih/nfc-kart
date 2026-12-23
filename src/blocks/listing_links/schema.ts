import { z } from "zod";
import { httpsUrl } from "@/lib/url";

// Bilerek yalnızca başlık ve link: ilan bilgisi (fiyat, fotoğraf, özellik) platforma girilmez.
export const listingLinksSchema = z.object({
  links: z.array(z.object({ title: z.string().trim().min(1).max(60), url: httpsUrl })).max(6),
});
export type ListingLinksData = z.infer<typeof listingLinksSchema>;

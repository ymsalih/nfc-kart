import { z } from "zod";
import { httpsUrl } from "@/lib/url";

export const locationSchema = z.object({
  address: z.string().trim().max(300),
  mapsUrl: httpsUrl.nullable(),
});
export type LocationData = z.infer<typeof locationSchema>;

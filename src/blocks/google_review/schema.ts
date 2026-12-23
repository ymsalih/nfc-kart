import { z } from "zod";
import { httpsUrl } from "@/lib/url";

const HOSTS = /^((www|search|maps)\.)?google\.(com|com\.tr)$|^g\.page$|^maps\.app\.goo\.gl$|^share\.google$/;

export const googleReviewSchema = z.object({
  url: httpsUrl
    .refine((value) => HOSTS.test(new URL(value).hostname), "Google yorum sayfanızın linkini yazın.")
    .nullable(),
});
export type GoogleReviewData = z.infer<typeof googleReviewSchema>;

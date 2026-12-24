import { z } from "zod";
import { type LinkPlatform, SOCIAL_PLATFORMS, socialUrl, type SocialPlatform } from "@/lib/social";
import { httpsUrl } from "@/lib/url";

/** Kullanıcı adı ya da profil linki. Boş olabilir. */
export const account = (platform: LinkPlatform) =>
  z
    .string()
    .trim()
    .max(300)
    .refine((value) => !value || socialUrl(platform, value) !== null, "Kullanıcı adını ya da profil linkini yazın.")
    // Sonradan eklenen platform eski kayıtları bozmasın.
    .default("");

export const socialSchema = z.object({
  /** Kart sahibinin yazdığı haliyle saklanır, linke gösterirken çevrilir. */
  accounts: z.object({
    instagram: account("instagram"),
    tiktok: account("tiktok"),
    facebook: account("facebook"),
    youtube: account("youtube"),
    x: account("x"),
    linkedin: account("linkedin"),
    telegram: account("telegram"),
  }),
  website: httpsUrl.nullable(),
  links: z.array(z.object({ label: z.string().trim().min(1).max(30), url: httpsUrl })).max(3),
});
export type SocialData = z.infer<typeof socialSchema>;

export function filledAccounts(data: SocialData): { platform: SocialPlatform; url: string }[] {
  return SOCIAL_PLATFORMS.flatMap((platform) => {
    const url = data.accounts[platform] ? socialUrl(platform, data.accounts[platform]) : null;
    return url ? [{ platform, url }] : [];
  });
}

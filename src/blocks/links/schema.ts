import { z } from "zod";
import { type LinkPlatform, socialUrl } from "@/lib/social";
import { httpsUrl } from "@/lib/url";
import { account } from "../social/schema";

/** Sayfadaki sıraları da budur. */
export const LINK_PLATFORMS = ["linkedin", "github", "instagram", "x"] as const satisfies LinkPlatform[];
export const MAX_LINKS = 5;

export const linksSchema = z.object({
  /** Kart sahibinin yazdığı haliyle saklanır, linke gösterirken çevrilir. */
  accounts: z.object({
    linkedin: account("linkedin"),
    github: account("github"),
    instagram: account("instagram"),
    x: account("x"),
  }),
  website: httpsUrl.nullable(),
  links: z.array(z.object({ label: z.string().trim().min(1, "Linkin adını yazın.").max(40), url: httpsUrl })).max(MAX_LINKS),
});
export type LinksData = z.infer<typeof linksSchema>;

export const filledAccounts = (data: LinksData) =>
  LINK_PLATFORMS.flatMap((platform) => {
    const url = data.accounts[platform] ? socialUrl(platform, data.accounts[platform]) : null;
    return url ? [{ platform, url }] : [];
  });

/** "https://www.linkedin.com/in/ahmet/" → "linkedin.com/in/ahmet" */
export function shortUrl(href: string): string {
  const { hostname, pathname } = new URL(href);
  let path = pathname;
  try {
    path = decodeURI(pathname);
  } catch { /* Bozuk kodlanmış adres olduğu gibi yazılır. */ }
  return `${hostname.replace(/^www\./, "")}${path}`.replace(/\/$/, "");
}

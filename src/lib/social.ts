import { toHttpsUrl } from "./url";

export const SOCIAL_PLATFORMS = [
  "instagram", "tiktok", "facebook", "youtube", "x", "linkedin", "telegram",
] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];
/** Hesabı linke çevrilebilen bütün siteler. */
export type LinkPlatform = SocialPlatform | "github";

const RULES: Record<LinkPlatform, { label: string; hosts: string[]; profile: (name: string) => string }> = {
  instagram: { label: "Instagram", hosts: ["instagram.com"], profile: (n) => `https://www.instagram.com/${n}` },
  tiktok: { label: "TikTok", hosts: ["tiktok.com"], profile: (n) => `https://www.tiktok.com/@${n}` },
  facebook: { label: "Facebook", hosts: ["facebook.com", "fb.com"], profile: (n) => `https://www.facebook.com/${n}` },
  youtube: { label: "YouTube", hosts: ["youtube.com", "youtu.be"], profile: (n) => `https://www.youtube.com/@${n}` },
  x: { label: "X", hosts: ["x.com", "twitter.com"], profile: (n) => `https://x.com/${n}` },
  linkedin: { label: "LinkedIn", hosts: ["linkedin.com"], profile: (n) => `https://www.linkedin.com/in/${n}` },
  github: { label: "GitHub", hosts: ["github.com"], profile: (n) => `https://github.com/${n}` },
  telegram: { label: "Telegram", hosts: ["t.me", "telegram.me"], profile: (n) => `https://t.me/${n}` },
};

export const socialLabel = (platform: LinkPlatform) => RULES[platform].label;

/** "@ahmet", "ahmet" ya da tam link → doğru adres. Başka siteye giden link reddedilir. */
export function socialUrl(platform: LinkPlatform, input: string): string | null {
  const value = input.trim();
  const { hosts, profile } = RULES[platform];

  const username = value.replace(/^@/, "");
  const looksLikeLink = value.includes("/") || hosts.some((h) => value.toLowerCase().startsWith(h));
  if (!looksLikeLink) return /^[\w.-]{2,100}$/.test(username) ? profile(username) : null;

  const url = URL.parse(toHttpsUrl(value) ?? "");
  if (!url || url.pathname === "/") return null;
  const host = url.hostname.toLowerCase();
  if (!hosts.some((h) => host === h || host.endsWith(`.${h}`))) return null;
  // Paylaşım linkindeki izleme parametreleri atılır. youtube.com/watch?v= gibi adreslerde sorgu anlamlıdır.
  if (platform !== "youtube" && platform !== "facebook") url.search = "";
  url.hash = "";
  return url.href;
}

export const LINK_TYPES = ["invite", "recovery"] as const;
export type LinkType = (typeof LINK_TYPES)[number];

/**
 * Belirteç # işaretinden sonra durur: sunucuya, loglara ve link önizlemesine hiç gitmez.
 * Ziyaretçi "Devam et"e basınca sayfadaki kod onu formla gönderir.
 */
export const accessLink = (siteUrl: string, type: LinkType, tokenHash: string) =>
  `${siteUrl}/davet#${type}.${tokenHash}`;

export function readAccessLink(hash: string): { type: LinkType; token: string } | null {
  const match = /^#(invite|recovery)\.([\w-]{20,200})$/.exec(hash);
  return match ? { type: match[1] as LinkType, token: match[2]! } : null;
}

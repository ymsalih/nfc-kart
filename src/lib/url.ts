import { z } from "zod";

/** Yalnızca https. `javascript:` gibi şemalar ve kullanıcı adı içeren adresler reddedilir. */
export const httpsUrl = z
  .string()
  .trim()
  .max(2000)
  .refine((value) => {
    const url = URL.parse(value);
    return url?.protocol === "https:" && !url.username && url.hostname.includes(".");
  }, "https:// ile başlayan geçerli bir adres yazın.");

/** "www.site.com" ya da "http://site.com" → "https://site.com". Geçersizse null. */
export function toHttpsUrl(input: string): string | null {
  const value = input.trim();
  if (!value || /\s/.test(value)) return null;
  const withScheme = /^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`;
  const candidate = withScheme.replace(/^http:/i, "https:");
  const parsed = httpsUrl.safeParse(candidate);
  return parsed.success ? parsed.data : null;
}

/** Gösterim için: https://www.site.com/a → site.com */
export function displayHost(url: string): string {
  return URL.parse(url)?.hostname.replace(/^www\./, "") ?? url;
}

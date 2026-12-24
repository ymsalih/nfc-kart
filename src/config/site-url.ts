const LOCAL_HOST = /^(localhost|127\.0\.0\.1|10\.[\d.]+|192\.168\.[\d.]+)$/;

/**
 * Kartlara kalıcı olarak yazılan linkler bu adresten üretilir. Bu yüzden hatalı
 * ya da eksik değer sessizce düzeltilmez, derleme anında hata verir.
 */
export function parseSiteUrl(value: string | undefined): string {
  if (!value) throw new Error("NEXT_PUBLIC_SITE_URL tanımlı değil (.env.example dosyasına bakın).");

  const url = URL.parse(value);
  if (!url) throw new Error(`NEXT_PUBLIC_SITE_URL geçerli bir adres değil: ${value}`);
  if (url.origin !== value.replace(/\/$/, "")) {
    throw new Error(`NEXT_PUBLIC_SITE_URL yalnızca alan adını içermeli: ${value}`);
  }

  const isLocalHttp = url.protocol === "http:" && LOCAL_HOST.test(url.hostname);
  if (url.protocol !== "https:" && !isLocalHttp) {
    throw new Error(`NEXT_PUBLIC_SITE_URL https ile başlamalı: ${value}`);
  }
  return url.origin;
}

export function getSiteUrl(): string {
  return parseSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
}

/** Deneme sitesinde kart basılmaz ve sayfalar arama motoruna girmez. İnternetteki deneme TRIAL_SITE=1 ile işaretlenir. */
export function isTrialSite(): boolean {
  return process.env.TRIAL_SITE === "1" || !getSiteUrl().startsWith("https://");
}

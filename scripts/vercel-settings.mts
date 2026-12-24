// Deneme sitesinin ayarlarını .env.local'den seçip .env.vercel dosyasına yazar: `pnpm deneme:ayarlar https://ADRES`
// Dosyanın içeriği Vercel'in ayar ekranına yapıştırılır, depoya girmez.
// SUPABASE_DB_URL ve BACKUP_PASSWORD bilerek yazılmaz, yalnızca bilgisayarda durur.
import { existsSync, writeFileSync } from "node:fs";
import { parseSiteUrl } from "../src/config/site-url.ts";

const REQUIRED = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SECRET_KEY", "VISITOR_HASH_SECRET"];

function stop(message: string): never {
  console.error(`HATA: ${message}`);
  process.exit(1);
}

if (!existsSync(".env.local")) stop(".env.local dosyası yok.");
process.loadEnvFile(".env.local");

if (!process.argv[2]?.startsWith("https://")) stop("Sitenin https ile başlayan adresini yazın.");
const siteUrl = parseSiteUrl(process.argv[2]);
const missing = REQUIRED.filter((name) => !process.env[name]);
if (missing.length) stop(`.env.local içinde boş: ${missing.join(", ")}`);

const settings = {
  NEXT_PUBLIC_SITE_URL: siteUrl,
  TRIAL_SITE: "1",
  OPEN_SECTORS: process.env.OPEN_SECTORS ?? "",
  ...Object.fromEntries(REQUIRED.map((name) => [name, process.env[name]])),
};
writeFileSync(".env.vercel", Object.entries(settings).filter(([, value]) => value).map(([name, value]) => `${name}=${value}\n`).join(""));
console.log(`.env.vercel hazır: ${Object.keys(settings).join(", ")}`);

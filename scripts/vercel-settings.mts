// Deneme sitesinin ayarlarını .env.local'den Vercel'e gönderir: `pnpm deneme:ayarlar https://ADRES`
// Değerler ekrana yazılmaz. SUPABASE_DB_URL ve BACKUP_PASSWORD bilerek gönderilmez, yalnızca bilgisayarda durur.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { parseSiteUrl } from "../src/config/site-url.ts";

const REQUIRED = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SECRET_KEY", "VISITOR_HASH_SECRET"];
const OPTIONAL = ["OPEN_SECTORS"];

function stop(message: string): never {
  console.error(`HATA: ${message}`);
  process.exit(1);
}

if (!existsSync(".vercel/project.json")) stop("Klasör henüz bir Vercel projesine bağlı değil.");
if (!existsSync(".env.local")) stop(".env.local dosyası yok.");
process.loadEnvFile(".env.local");

const siteUrl = parseSiteUrl(process.argv[2]);
if (!siteUrl.startsWith("https://")) stop("Sitenin https ile başlayan adresini yazın.");
const missing = REQUIRED.filter((name) => !process.env[name]);
if (missing.length) stop(`.env.local içinde boş: ${missing.join(", ")}`);

const settings: [string, string][] = [
  ["NEXT_PUBLIC_SITE_URL", siteUrl],
  ["TRIAL_SITE", "1"],
  ...[...REQUIRED, ...OPTIONAL].flatMap((name): [string, string][] => (process.env[name] ? [[name, process.env[name]]] : [])),
];

for (const [name, value] of settings) {
  // Değer komut satırına değil girdiye yazılır. Ad sabit listeden gelir.
  const { status, stderr } = spawnSync(`vercel env add ${name} production --force --yes`, { shell: true, input: value, encoding: "utf8" });
  if (status !== 0) stop(`${name} gönderilemedi.\n${stderr.replaceAll(value, "***")}`);
  console.log(`${name} gönderildi`);
}
console.log("\nAyarlar tamam.");

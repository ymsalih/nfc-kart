// Ücretsiz Supabase projesi 7 gün hareketsiz kalınca durdurulur. Bu betik veritabanına
// birkaç küçük okuma isteği atar, hiçbir veriyi değiştirmez ve yazdırmaz: `pnpm db:ping`
import { appendFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Zamanlayıcı betiği başka klasörden de çalıştırabilir, yol dosyanın yerine göre bulunur.
const envFile = fileURLToPath(new URL("../.env.local", import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
const REQUESTS = 5;

// Zamanlayıcı görünmez çalıştığı için --log ile sonuç keep-alive.log dosyasına da yazılır.
function report(message) {
  const line = `${new Date().toISOString()} ${message}`;
  console.log(line);
  if (process.argv.includes("--log")) {
    appendFileSync(fileURLToPath(new URL("../keep-alive.log", import.meta.url)), `${line}\n`);
  }
}

async function ping() {
  if (!url || !key) throw new Error(".env.local içinde Supabase adresi veya gizli anahtar boş.");
  for (let i = 0; i < REQUESTS; i++) {
    const response = await fetch(new URL("/rest/v1/profiles?select=id&limit=1", url), {
      headers: { apikey: key },
      signal: AbortSignal.timeout(30_000),
    });
    await response.body?.cancel();
    if (!response.ok) throw new Error(`Veritabanı ${response.status} yanıtı verdi.`);
  }
}

try {
  await ping();
  report(`veritabanı uyanık (${REQUESTS} istek)`);
} catch (error) {
  report(`HATA: ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
}

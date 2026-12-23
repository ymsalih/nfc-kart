// Supabase CLI'yi .env.local içindeki SUPABASE_DB_URL'e karşı çalıştırır, `supabase login` gerekmez.
// Örnek: node scripts/supabase.mjs db push --dry-run
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const dbUrl = process.env.SUPABASE_DB_URL;
if (!dbUrl) {
  console.error("SUPABASE_DB_URL boş. .env.local dosyasını doldurun.");
  process.exit(1);
}

const cli = "node_modules/supabase/dist/supabase.js";
const { status } = spawnSync(
  process.execPath,
  [cli, ...process.argv.slice(2), `--remote=${dbUrl}`],
  { stdio: "inherit" },
);
process.exit(status ?? 1);

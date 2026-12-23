// Yönetici hesabı açar ya da var olan yöneticiye yeni şifre linki üretir: `pnpm yonetici <e-posta>`
import { existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { getSiteUrl } from "../src/config/site-url.ts";
import { accessLink } from "../src/features/auth/links.ts";
import type { Database } from "../src/lib/supabase/database.types.ts";

function stop(message: string): never {
  console.error(`HATA: ${message}`);
  process.exit(1);
}

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
if (!url || !key) stop("Supabase adresi veya gizli anahtar boş (.env.local).");

const email = process.argv[2]?.trim().toLowerCase();
if (!email?.includes("@")) stop("E-posta adresini yazın: pnpm yonetici ad@ornek.com");

const supabase = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const { admin } = supabase.auth;

let type: "invite" | "recovery" = "invite";
let { data, error } = await admin.generateLink({ type, email });
if (error?.code === "email_exists") {
  type = "recovery";
  ({ data, error } = await admin.generateLink({ type, email }));
}
if (error || !data.user) stop(`Link üretilemedi: ${error?.message}`);

const { data: profile, error: profileError } = await supabase
  .from("profiles").select("full_name").eq("owner_id", data.user.id).maybeSingle();
if (profileError) stop(`Veritabanı hatası: ${profileError.message}`);
if (profile) stop(`Bu adres ${profile.full_name} adlı kart sahibine ait. Yönetici için başka bir adres kullanın.`);

// Rol app_metadata içindedir, kullanıcı kendisi değiştiremez.
const { error: roleError } = await admin.updateUserById(data.user.id, { app_metadata: { role: "admin" } });
if (roleError) stop(`Yönetici yetkisi verilemedi: ${roleError.message}`);

console.log(`${email} artık yönetici. Şifrenizi belirlemek için bu linki tarayıcıda açın (site çalışıyor olmalı):

${accessLink(getSiteUrl(), type, data.properties.hashed_token)}

Link bir kez kullanılır. Kimseyle paylaşmayın.`);

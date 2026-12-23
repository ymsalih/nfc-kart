import { getSiteUrl } from "@/config/site-url";

export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase adresi veya herkese açık anahtar tanımlı değil (.env.example).");
  return { url, key };
}

/** Tarayıcıda Supabase istemcisi yok, bu yüzden oturum çerezini sayfadaki kod okuyamaz. */
export const sessionCookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: getSiteUrl().startsWith("https://"),
  path: "/",
});

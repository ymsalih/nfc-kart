import "server-only";
import { type AuthError, createClient, isAuthRetryableFetchError, type User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createSessionClient } from "./supabase/server";
import { supabaseEnv } from "./supabase/session";

const isOutage = (error: AuthError) =>
  isAuthRetryableFetchError(error) || error.status === 429 || (error.status ?? 0) >= 500;

/**
 * Oturumu her istekte Supabase'e doğrulatır: kapatılan oturum hemen geçersiz olur.
 * Supabase'e ulaşılamaması "giriş yapılmamış" sayılmaz, yoksa kişi giriş sayfasına atılırdı.
 */
export const getUser = cache(async (): Promise<User | null> => {
  const { auth } = await createSessionClient();
  let { data, error } = await auth.getUser();
  if (error && isOutage(error)) ({ data, error } = await auth.getUser());
  if (error && isOutage(error)) throw new Error(`Oturum doğrulanamadı: ${error.code ?? error.name}`);
  return data.user;
});

/** Rol yalnızca app_metadata'dan okunur, user_metadata'yı kullanıcı kendisi değiştirebilir. */
export const isAdmin = (user: User) => user.app_metadata.role === "admin";

export const homePath = (user: User) => (isAdmin(user) ? "/yonetim" : "/panel");

export async function requireUser(): Promise<User> {
  return (await getUser()) ?? redirect("/giris");
}

/** Yönetim sayfalarının ve işlemlerinin ilk satırı. */
export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  return isAdmin(user) ? user : redirect("/panel");
}

/**
 * Açık kalmış oturumu ele geçiren biri IBAN'ı değiştiremesin diye şifreyi yeniden denetler.
 * Çerezlere dokunmaz. Deneme sayısını çağıran sınırlar.
 */
export async function verifyPassword({ email }: User, password: string): Promise<boolean> {
  if (!email || !password || password.length > 200) return false;
  const { url, key } = supabaseEnv();
  const { auth } = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  const { error } = await auth.signInWithPassword({ email, password });
  if (error?.code === "invalid_credentials") return false;
  if (error) throw new Error(`Şifre denetlenemedi: ${error.code}`);
  // Denetim için açılan oturum geride kalmasın, kişinin kendi oturumu sürer.
  await auth.signOut({ scope: "local" });
  return true;
}

const LINK_LIFETIME = 30 * 60;

/**
 * Oturum son 30 dakikada davet ya da yenileme linkiyle mi açıldı? Şifre yalnızca o zaman eskisi
 * sorulmadan belirlenir. Yoksa açık kalmış oturumu ele geçiren biri şifreyi değiştirebilirdi.
 */
export async function openedByLink(): Promise<boolean> {
  const { data } = await (await createSessionClient()).auth.getClaims();
  const now = Date.now() / 1000;
  return (data?.claims.amr ?? []).some(
    (entry) => typeof entry !== "string" && entry.method !== "password" && now - entry.timestamp < LINK_LIFETIME,
  );
}

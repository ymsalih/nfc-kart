import "server-only";
import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createSessionClient } from "./supabase/server";

/** Oturumu her istekte Supabase'e doğrulatır: kapatılan oturum hemen geçersiz olur. */
export const getUser = cache(async (): Promise<User | null> => {
  const { data } = await (await createSessionClient()).auth.getUser();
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

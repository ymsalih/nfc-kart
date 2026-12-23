import "server-only";
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { sessionCookieOptions, supabaseEnv } from "./session";

/** Kullanıcının kendi yetkisiyle çalışır, RLS uygulanır. */
export async function createSessionClient() {
  const store = await cookies();
  // Supabase istemcisi açılırken saati okur, sayfa önceden üretilirken buna izin verilmez.
  await io();
  const { url, key } = supabaseEnv();
  return createServerClient<Database>(url, key, {
    cookieOptions: sessionCookieOptions(),
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // Sayfa çizilirken çerez yazılamaz. Oturumu proxy.ts yeniler.
        }
      },
    },
  });
}

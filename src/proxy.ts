import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { sessionCookieOptions, supabaseEnv } from "@/lib/supabase/session";

export const config = {
  matcher: ["/yonetim/:path*", "/panel/:path*", "/onizleme/:path*", "/davet/sifre"],
};

/**
 * Süresi dolan oturumu yeniler ve girişsiz ziyaretçiyi baştan çevirir. Asıl yetki denetimi
 * burada değil, her sayfa ve işlemin içindedir (src/lib/auth.ts).
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, key } = supabaseEnv();
  const supabase = createServerClient(url, key, {
    cookieOptions: sessionCookieOptions(),
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list, headers) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  // Form gönderimleri yönlendirilmez, işlem kendi yetki denetimini yapar.
  if (request.method !== "GET") return response;

  const path = request.nextUrl.pathname;
  const redirectTo = (target: string) => {
    const redirect = NextResponse.redirect(new URL(target, request.url));
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    return redirect;
  };
  if (!data) return redirectTo(path === "/davet/sifre" ? "/davet" : `/giris?devam=${encodeURIComponent(path)}`);
  if (path.startsWith("/yonetim") && data.claims.app_metadata?.role !== "admin") return redirectTo("/panel");
  return response;
}

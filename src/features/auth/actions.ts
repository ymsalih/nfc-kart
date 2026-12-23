"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { brand } from "@/config/brand";
import { getSiteUrl } from "@/config/site-url";
import { type ActionResult, failure } from "@/lib/action-result";
import { getUser, homePath, openedByLink } from "@/lib/auth";
import { sendMail } from "@/lib/mail";
import { allow } from "@/lib/rate-limit";
import { reportError } from "@/lib/report-error";
import { createSessionClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { privateHash, visitorHash } from "@/lib/visitor";
import { accessLink, LINK_TYPES } from "./links";

const QUARTER_HOUR = 15 * 60;
const HOUR = 3600;
const TOO_MANY = "Çok sayıda deneme yapıldı. Biraz bekleyip yeniden deneyin.";

const email = z.string().trim().toLowerCase().pipe(z.email("Geçerli bir e-posta adresi yazın."));

export async function signIn(formData: FormData): Promise<ActionResult> {
  const parsed = z.object({ email, password: z.string().min(1).max(200) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return failure("E-posta adresinizi ve şifrenizi yazın.");

  const allowed =
    (await allow(`login:${visitorHash(await headers())}`, 20, QUARTER_HOUR)) &&
    (await allow(`login:${privateHash(parsed.data.email)}`, 10, QUARTER_HOUR));
  if (!allowed) return failure(TOO_MANY);

  const { data, error } = await (await createSessionClient()).auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.code === "invalid_credentials") return failure("E-posta veya şifre hatalı.");
    reportError(error.code ?? error.name, "Giriş");
    return failure("Şu anda giriş yapılamıyor. Biraz sonra yeniden deneyin.");
  }

  // Yalnızca kendi panelimize döner, dışarıdan verilen adrese gitmez.
  const next = formData.get("devam");
  const isOwnPath = typeof next === "string" && /^\/(yonetim|panel|onizleme)(\/[\w/-]*)?$/.test(next);
  redirect(isOwnPath ? next : homePath(data.user));
}

export async function signOut() {
  await (await createSessionClient()).auth.signOut({ scope: "local" });
  redirect("/giris");
}

/** Hesap olsun olmasın aynı yanıtı verir: kimin müşteri olduğu öğrenilemesin. */
export async function requestPasswordReset(formData: FormData): Promise<ActionResult> {
  const parsed = email.safeParse(formData.get("email"));
  if (!parsed.success) return failure("Geçerli bir e-posta adresi yazın.");
  const address = parsed.data;

  if (!(await allow(`reset:${visitorHash(await headers())}`, 10, HOUR))) return failure(TOO_MANY);
  // Yanıttan sonra: gönderim süresi hesabın var olup olmadığını ele vermesin.
  after(async () => {
    try {
      if (await allow(`reset:${privateHash(address)}`, 3, HOUR)) await sendResetLink(address);
    } catch (error) {
      reportError(error, "Şifre yenileme e-postası");
    }
  });
  return { ok: true, message: "Bu adresle bir hesap varsa, şifre yenileme linkini gönderdik. Gelen kutunuza bakın." };
}

async function sendResetLink(address: string) {
  const { data, error } = await createServiceClient().auth.admin.generateLink({ type: "recovery", email: address });
  if (error?.code === "user_not_found") return;
  if (error) throw new Error(`Yenileme linki üretilemedi: ${error.code}`);
  const isSent = await sendMail({
    to: address,
    subject: `${brand.name} şifre yenileme`,
    text: `Merhaba,\n\nŞifrenizi yenilemek için bu linki açın:\n${accessLink(getSiteUrl(), "recovery", data.properties.hashed_token)}\n\nBu isteği siz yapmadıysanız bu e-postayı dikkate almayın, şifreniz değişmez.\n\n${brand.name}`,
  });
  if (!isSent) reportError("SMTP ayarları boş (.env.example).", "Şifre yenileme e-postası");
}

/** Link ancak "Devam et" düğmesiyle harcanır (SPEC, bölüm 6.5). */
export async function acceptLink(type: string, token: string): Promise<ActionResult> {
  const parsed = z.object({ type: z.enum(LINK_TYPES), token: z.string().min(20).max(200) }).safeParse({ type, token });
  if (!parsed.success) return failure("Bu link eksik ya da hatalı.");

  const { error } = await (await createSessionClient()).auth.verifyOtp({
    type: parsed.data.type, token_hash: parsed.data.token,
  });
  if (error) return failure("Bu linkin süresi dolmuş ya da daha önce kullanılmış.");
  redirect("/davet/sifre");
}

const passwordSchema = z
  .object({
    password: z.string().min(8, "Şifre en az 8 karakter olmalı.").max(72, "Şifre en fazla 72 karakter olabilir."),
    repeat: z.string(),
  })
  .refine((value) => value.password === value.repeat, { path: ["repeat"], message: "İki şifre aynı değil." });

export async function setPassword(formData: FormData): Promise<ActionResult> {
  const user = await getUser();
  if (!user || !(await openedByLink())) return failure("Süre doldu. Yeni bir link isteyin.");

  const parsed = passwordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return failure("Şifre kaydedilmedi.", { password: fieldErrors.password?.[0], repeat: fieldErrors.repeat?.[0] });
  }

  const { auth } = await createSessionClient();
  const { error } = await auth.updateUser({
    password: parsed.data.password,
    // Yalnızca yönetim listesindeki "şifre belirlenmedi" yazısı için, yetki kararında kullanılmaz.
    data: { has_password: true },
  });
  if (error?.code === "weak_password") {
    return failure("Şifre kaydedilmedi.", { password: "Bu şifre kolay tahmin edilir, başka bir şifre yazın." });
  }
  // same_password: zaten istediği şifre geçerli.
  if (error && error.code !== "same_password") {
    reportError(error.code ?? error.name, "Şifre kaydı");
    return failure("Şifre kaydedilemedi. Biraz sonra yeniden deneyin.");
  }
  const { error: signOutError } = await auth.signOut({ scope: "others" });
  if (signOutError) reportError(signOutError.code ?? signOutError.name, "Diğer oturumları kapatma");
  redirect(homePath(user));
}

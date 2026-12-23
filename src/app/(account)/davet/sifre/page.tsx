import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, TextField } from "@/components/form";
import { setPassword } from "@/features/auth/actions";
import { openedByLink, requireUser } from "@/lib/auth";
import { AuthCard } from "../../AuthCard";

export const metadata: Metadata = { title: "Yeni şifre" };

export default async function SetPasswordPage() {
  const user = await requireUser();
  if (!(await openedByLink())) {
    return (
      <AuthCard title="Süre doldu">
        <p className="leading-relaxed">Şifre belirlemek için yeni bir link isteyin.</p>
        <Link href="/giris/sifremi-unuttum" className="inline-block py-3 underline underline-offset-4">Yeni link iste</Link>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Yeni şifrenizi yazın">
      <p className="leading-relaxed">Bundan sonra <strong>{user.email}</strong> adresi ve bu şifreyle giriş yapacaksınız.</p>
      <ActionForm action={setPassword} submitLabel="Şifreyi kaydet" submitClassName="w-full">
        <input type="hidden" autoComplete="username" value={user.email} readOnly />
        <TextField name="password" label="Yeni şifre" type="password" autoComplete="new-password" hint="En az 8 karakter." />
        <TextField name="repeat" label="Yeni şifre (bir daha)" type="password" autoComplete="new-password" />
      </ActionForm>
    </AuthCard>
  );
}

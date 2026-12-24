import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ActionForm, PasswordField, TextField } from "@/components/form";
import { signIn } from "@/features/auth/actions";
import { AuthCard } from "../AuthCard";

export const metadata: Metadata = { title: "Giriş" };

export default function SignInPage({ searchParams }: PageProps<"/giris">) {
  return (
    <AuthCard title="Giriş yapın">
      <ActionForm action={signIn} submitLabel="Giriş yap" submitClassName="w-full">
        <TextField name="email" label="E-posta" type="email" autoComplete="username" inputMode="email" />
        <PasswordField name="password" label="Şifre" autoComplete="current-password" />
        <Suspense>
          <ReturnPath searchParams={searchParams} />
        </Suspense>
      </ActionForm>
      <Link href="/giris/sifremi-unuttum" className="inline-block py-3 underline underline-offset-4">
        Şifremi unuttum
      </Link>
    </AuthCard>
  );
}

async function ReturnPath({ searchParams }: Pick<PageProps<"/giris">, "searchParams">) {
  const { devam } = await searchParams;
  return typeof devam === "string" ? <input type="hidden" name="devam" value={devam} /> : null;
}

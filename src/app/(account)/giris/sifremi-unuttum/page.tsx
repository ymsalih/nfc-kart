import type { Metadata } from "next";
import { ActionForm, TextField } from "@/components/form";
import { brand } from "@/config/brand";
import { requestPasswordReset } from "@/features/auth/actions";
import { whatsappUrl } from "@/lib/phone";
import { AuthCard } from "../../AuthCard";

export const metadata: Metadata = { title: "Şifremi unuttum" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Şifrenizi yenileyin">
      <p className="leading-relaxed">E-posta adresinizi yazın, şifre yenileme linkini gönderelim.</p>
      <ActionForm action={requestPasswordReset} submitLabel="Link gönder" submitClassName="w-full">
        <TextField name="email" label="E-posta" type="email" autoComplete="username" inputMode="email" />
      </ActionForm>
      {brand.whatsapp && (
        <a
          href={whatsappUrl(brand.whatsapp, "Merhaba, e-postama ulaşamıyorum. Şifremi yenilemek istiyorum.")}
          className="inline-block py-3 underline underline-offset-4"
        >
          E-postama ulaşamıyorum
        </a>
      )}
    </AuthCard>
  );
}

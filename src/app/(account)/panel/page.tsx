import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { signOut } from "@/features/auth/actions";
import { requireUser } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";
import { AuthCard } from "../AuthCard";

export const metadata: Metadata = { title: "Panelim" };

// Geçici sayfa. Kart sahibi paneli Faz 5'te yapılacak.
export default async function OwnerPage() {
  await requireUser();
  const { data: profile } = await (await createSessionClient())
    .from("profiles").select("full_name, slug, is_published").maybeSingle();
  return (
    <AuthCard title={profile ? `Hoş geldiniz, ${profile.full_name}` : "Hoş geldiniz"}>
      <p className="leading-relaxed">
        {profile ? "Paneliniz hazırlanıyor. Yakında bilgilerinizi buradan değiştirebileceksiniz." : "Hesabınıza bağlı bir sayfa yok."}
      </p>
      {profile?.is_published && (
        <a href={`/${profile.slug}`} className="block py-3 underline underline-offset-4">Sayfamı gör</a>
      )}
      <form action={signOut}><Button variant="outline">Çıkış yap</Button></form>
    </AuthCard>
  );
}

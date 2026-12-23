"use client";

import { useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { ActionForm, TextField } from "@/components/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { whatsappUrl } from "@/lib/phone";
import { createInvite } from "./invite";

export function InviteForm({ profileId, email, whatsapp, brandName }: {
  profileId: string; email: string; whatsapp: string | null; brandName: string;
}) {
  const [link, setLink] = useState<string | null>(null);
  return (
    <div className="space-y-4">
      <ActionForm
        action={async (formData) => {
          const result = await createInvite(profileId, formData);
          setLink(result?.link ?? null);
          return result;
        }}
        submitLabel={link ? "Yeni link oluştur" : "Davet linki oluştur"}
        className="max-w-sm space-y-4"
      >
        <TextField name="email" label="Giriş e-postası" type="email" defaultValue={email} hint="Kişi bu adresle giriş yapar. Buradan e-posta gönderilmez." />
      </ActionForm>
      {link && (
        <div className="flex max-w-xl flex-wrap items-center gap-3">
          <Input readOnly aria-label="Davet linki" value={link} onFocus={(event) => event.target.select()} className="font-mono text-sm" />
          <CopyButton text={link} label="Linki kopyala" />
          {whatsapp && (
            <Button asChild variant="outline" size="sm">
              <a target="_blank" rel="noopener noreferrer" href={whatsappUrl(whatsapp, `Merhaba, ${brandName} sayfanızı yönetmek için şifrenizi bu linkten belirleyin: ${link}`)}>
                WhatsApp&apos;ta aç
              </a>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

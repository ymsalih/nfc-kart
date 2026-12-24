"use client";

import { ActionButton, ActionForm, TextField } from "@/components/form";
import { failure } from "@/lib/action-result";
import { removeCv, uploadCv } from "./actions";
import { cvError } from "./schema";

/** Panel ve yönetimde ortak: yüklü CV'yi açar, değiştirir, kaldırır. */
export function CvForm({ profileId, uploadedAt }: { profileId: string; uploadedAt: string | null }) {
  return (
    <div className="max-w-xl space-y-6">
      {uploadedAt && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a href={`/onizleme/${profileId}/cv`} target="_blank" className="py-2 font-medium underline underline-offset-4">Yüklü CV&apos;yi aç</a>
          <span className="text-sm text-muted-foreground">
            {new Date(uploadedAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" })} tarihinde yüklendi
          </span>
          <ActionButton variant="outline" size="sm" action={removeCv.bind(null, profileId)}>CV&apos;yi kaldır</ActionButton>
        </div>
      )}
      <ActionForm
        // Büyük dosya hiç gönderilmeden reddedilir.
        action={async (formData) => {
          const problem = await cvError(formData.get("cv"));
          return problem ? failure("CV yüklenmedi.", { cv: problem }) : uploadCv(profileId, formData);
        }}
        submitLabel={uploadedAt ? "Yenisini yükle" : "CV'yi yükle"} resetOnSuccess
      >
        <TextField
          name="cv" label={uploadedAt ? "Yeni PDF" : "PDF dosyası"} type="file" accept="application/pdf,.pdf"
          className="h-auto cursor-pointer py-2 file:mr-3 file:cursor-pointer"
          hint="Yalnızca PDF, en fazla 3 MB. Sayfayı açan herkes görebilir: T.C. kimlik numarası, doğum tarihi ve ev adresi yazıyorsa önce silin."
        />
      </ActionForm>
    </div>
  );
}

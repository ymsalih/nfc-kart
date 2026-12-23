"use client";

import { useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { SOCIAL_PLATFORMS, socialLabel } from "@/lib/social";
import { BlockEditor, type EditorForm, requiredUrlValue, TextRow, urlValue } from "../editor";
import type { BlockEditorProps } from "../types";
import { type SocialData, socialSchema } from "./schema";

const MAX_LINKS = 3;

export default function SocialEditor(props: BlockEditorProps<SocialData>) {
  return (
    <BlockEditor schema={socialSchema} {...props}>
      {(form) => <Accounts form={form} />}
    </BlockEditor>
  );
}

function Accounts({ form }: { form: EditorForm<typeof socialSchema> }) {
  const { register, control, formState: { errors } } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "links" });
  return (
    <>
      <p className="text-sm text-muted-foreground">Kullanıcı adını (@ahmet) ya da profil linkini yazın. Boş bıraktığınız hesap görünmez.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {SOCIAL_PLATFORMS.map((platform) => (
          <TextRow
            key={platform} label={socialLabel(platform)} autoCapitalize="none" spellCheck={false}
            error={errors.accounts?.[platform]} {...register(`accounts.${platform}`)}
          />
        ))}
        <TextRow label="Web sitesi" inputMode="url" error={errors.website} {...register("website", urlValue)} />
      </div>
      {fields.map((field, index) => (
        <fieldset key={field.id} className="space-y-3 rounded-md border p-4">
          <legend className="px-1 text-sm font-medium">{index + 1}. özel link</legend>
          <TextRow label="Düğme yazısı" maxLength={30} error={errors.links?.[index]?.label} {...register(`links.${index}.label`)} />
          <TextRow label="Adres" inputMode="url" error={errors.links?.[index]?.url} {...register(`links.${index}.url`, requiredUrlValue)} />
          <Button type="button" variant="outline" size="sm" onClick={() => remove(index)}>Linki kaldır</Button>
        </fieldset>
      ))}
      {fields.length < MAX_LINKS && (
        <Button type="button" variant="outline" className="mr-3" onClick={() => append({ label: "", url: "" })}>Özel link ekle</Button>
      )}
    </>
  );
}

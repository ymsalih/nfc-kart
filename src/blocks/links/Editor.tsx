"use client";

import { useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { socialLabel } from "@/lib/social";
import { BlockEditor, type EditorForm, requiredUrlValue, TextRow, urlValue } from "../editor";
import type { BlockEditorProps } from "../types";
import { LINK_PLATFORMS, type LinksData, linksSchema, MAX_LINKS } from "./schema";

export default function LinksEditor(props: BlockEditorProps<LinksData>) {
  return (
    <BlockEditor schema={linksSchema} {...props}>
      {(form) => <Links form={form} />}
    </BlockEditor>
  );
}

function Links({ form }: { form: EditorForm<typeof linksSchema> }) {
  const { register, control, formState: { errors } } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "links" });
  return (
    <>
      <p className="text-sm text-muted-foreground">Kullanıcı adını ya da profil linkini yazın. Boş bıraktığınız görünmez.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {LINK_PLATFORMS.map((platform) => (
          <TextRow
            key={platform} label={socialLabel(platform)} autoCapitalize="none" spellCheck={false}
            error={errors.accounts?.[platform]} {...register(`accounts.${platform}`)}
          />
        ))}
        <TextRow label="Web sitesi" inputMode="url" error={errors.website} {...register("website", urlValue)} />
      </div>
      {fields.map((field, index) => (
        <fieldset key={field.id} className="space-y-3 rounded-md border p-4">
          <legend className="px-1 text-sm font-medium">{index + 1}. başka adres</legend>
          <TextRow label="Adı" maxLength={40} placeholder="Medium yazılarım" error={errors.links?.[index]?.label} {...register(`links.${index}.label`)} />
          <TextRow label="Adres" inputMode="url" error={errors.links?.[index]?.url} {...register(`links.${index}.url`, requiredUrlValue)} />
          <Button type="button" variant="outline" size="sm" onClick={() => remove(index)}>Adresi kaldır</Button>
        </fieldset>
      ))}
      {fields.length < MAX_LINKS && (
        <Button type="button" variant="outline" className="mr-3" onClick={() => append({ label: "", url: "" })}>Başka adres ekle</Button>
      )}
    </>
  );
}

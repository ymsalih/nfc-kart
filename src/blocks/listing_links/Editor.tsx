"use client";

import { useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { BlockEditor, type EditorForm, requiredUrlValue, TextRow, urlValue } from "../editor";
import type { BlockEditorProps } from "../types";
import { type ListingLinksData, listingLinksSchema } from "./schema";

const MAX_LINKS = 6;

export default function ListingLinksEditor(props: BlockEditorProps<ListingLinksData>) {
  return (
    <BlockEditor schema={listingLinksSchema} {...props}>
      {(form) => <Links form={form} />}
    </BlockEditor>
  );
}

function Links({ form }: { form: EditorForm<typeof listingLinksSchema> }) {
  const { register, control, formState: { errors } } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "links" });
  return (
    <>
      <p className="text-sm text-muted-foreground">
        Yalnızca doğrulanmış ilanlarınızın bulunduğu sayfalara link verin. İlanın kendisi buraya girilmez.
      </p>
      <TextRow
        label="Sahibinden linki" inputMode="url" placeholder="magazaniz.sahibinden.com" hint="Mağazanızın ya da ilanınızın linkini yapıştırın. Sayfada en üstte “Sahibinden ilanlarım” diye görünür."
        error={errors.sahibinden} {...register("sahibinden", urlValue)}
      />
      {fields.map((field, index) => (
        <fieldset key={field.id} className="space-y-3 rounded-md border p-4">
          <legend className="px-1 text-sm font-medium">{index + 1}. link</legend>
          <TextRow label="Başlık" placeholder="Satılık portföyüm" maxLength={60} error={errors.links?.[index]?.title} {...register(`links.${index}.title`)} />
          <TextRow label="Adres" inputMode="url" error={errors.links?.[index]?.url} {...register(`links.${index}.url`, requiredUrlValue)} />
          <Button type="button" variant="outline" size="sm" onClick={() => remove(index)}>Linki kaldır</Button>
        </fieldset>
      ))}
      {fields.length < MAX_LINKS && (
        <Button type="button" variant="outline" className="mr-3" onClick={() => append({ title: "", url: "" })}>Başka link ekle</Button>
      )}
    </>
  );
}

"use client";

import { useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { BlockEditor, type EditorForm, integerValue, TextRow } from "../editor";
import type { BlockEditorProps } from "../types";
import { type ServicesData, servicesSchema } from "./schema";

const MAX_ITEMS = 40;

export default function ServicesEditor(props: BlockEditorProps<ServicesData>) {
  return (
    <BlockEditor schema={servicesSchema} {...props}>
      {(form) => <Items form={form} />}
    </BlockEditor>
  );
}

function Items({ form }: { form: EditorForm<typeof servicesSchema> }) {
  const { register, control, formState: { errors } } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  return (
    <>
      <p className="text-sm text-muted-foreground">Süre, fiyat ve kategori boş kalabilir. Aynı kategoriyi yazdığınız hizmetler tek başlık altında toplanır.</p>
      {fields.map((field, index) => {
        const error = errors.items?.[index];
        return (
          <fieldset key={field.id} className="space-y-3 rounded-md border p-4">
            <legend className="px-1 text-sm font-medium">{index + 1}. hizmet</legend>
            <TextRow label="Hizmet" maxLength={60} error={error?.name} {...register(`items.${index}.name`)} />
            <div className="grid grid-cols-2 gap-3">
              <TextRow label="Fiyat (TL)" inputMode="numeric" error={error?.price && WHOLE_NUMBER} {...register(`items.${index}.price`, integerValue)} />
              <TextRow label="Süre (dakika)" inputMode="numeric" error={error?.minutes && WHOLE_NUMBER} {...register(`items.${index}.minutes`, integerValue)} />
            </div>
            <TextRow label="Kategori" maxLength={40} error={error?.category} {...register(`items.${index}.category`)} />
            <Button type="button" variant="outline" size="sm" onClick={() => remove(index)}>Hizmeti kaldır</Button>
          </fieldset>
        );
      })}
      {fields.length < MAX_ITEMS && (
        <Button type="button" variant="outline" className="mr-3" onClick={() => append({ name: "", category: "", minutes: null, price: null })}>Hizmet ekle</Button>
      )}
    </>
  );
}

const WHOLE_NUMBER = { message: "Yalnızca rakam yazın, örneğin 450." };

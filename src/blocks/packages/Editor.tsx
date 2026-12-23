"use client";

import { useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { BlockEditor, type EditorForm, integerValue, TextAreaRow, TextRow, WHOLE_NUMBER_ERROR } from "../editor";
import type { BlockEditorProps } from "../types";
import { type PackagesData, packagesSchema } from "./schema";

const MAX_ITEMS = 8;

export default function PackagesEditor(props: BlockEditorProps<PackagesData>) {
  return (
    <BlockEditor schema={packagesSchema} {...props}>
      {(form) => <Items form={form} />}
    </BlockEditor>
  );
}

function Items({ form }: { form: EditorForm<typeof packagesSchema> }) {
  const { register, control, formState: { errors } } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  return (
    <>
      {fields.map((field, index) => {
        const error = errors.items?.[index];
        return (
          <fieldset key={field.id} className="space-y-3 rounded-md border p-4">
            <legend className="px-1 text-sm font-medium">{index + 1}. paket</legend>
            <TextRow label="Paket adı" maxLength={60} error={error?.name} {...register(`items.${index}.name`)} />
            <div className="grid grid-cols-2 gap-3">
              <TextRow label="Süre" maxLength={40} placeholder="3 ay" error={error?.duration} {...register(`items.${index}.duration`)} />
              <TextRow label="Fiyat (TL)" inputMode="numeric" error={error?.price && WHOLE_NUMBER_ERROR} {...register(`items.${index}.price`, integerValue)} />
            </div>
            <TextAreaRow label="Neler dahil" hint="Her maddeyi ayrı satıra yazın." rows={3} maxLength={400} error={error?.details} {...register(`items.${index}.details`)} />
            <Button type="button" variant="outline" size="sm" onClick={() => remove(index)}>Paketi kaldır</Button>
          </fieldset>
        );
      })}
      {fields.length < MAX_ITEMS && (
        <Button type="button" variant="outline" className="mr-3" onClick={() => append({ name: "", duration: "", price: null, details: "" })}>Paket ekle</Button>
      )}
    </>
  );
}

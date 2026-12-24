"use client";

import { useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { BlockEditor, type EditorForm, TextRow } from "../editor";
import type { BlockEditorProps } from "../types";
import { type CareerData, careerSchema, MAX_ITEMS } from "./schema";

const LISTS = {
  jobs: { title: "Çalıştığınız yerler", place: "İş yeri", detail: "Görev", years: "2023'ten beri", add: "İş yeri ekle" },
  schools: { title: "Okullar", place: "Okul", detail: "Bölüm", years: "2019 - 2023", add: "Okul ekle" },
} as const;

export default function CareerEditor(props: BlockEditorProps<CareerData>) {
  return (
    <BlockEditor schema={careerSchema} {...props}>
      {(form) => <><Items form={form} name="jobs" /><Items form={form} name="schools" /></>}
    </BlockEditor>
  );
}

function Items({ form, name }: { form: EditorForm<typeof careerSchema>; name: keyof typeof LISTS }) {
  const { register, control, formState: { errors } } = form;
  const { fields, append, remove } = useFieldArray({ control, name });
  const labels = LISTS[name];
  return (
    <section aria-label={labels.title} className="space-y-3">
      <h4 className="font-medium">{labels.title}</h4>
      {fields.map((field, index) => (
        <fieldset key={field.id} className="space-y-3 rounded-md border p-4">
          <legend className="px-1 text-sm font-medium">{index + 1}. {labels.place.toLocaleLowerCase("tr-TR")}</legend>
          <TextRow label={labels.place} maxLength={120} error={errors[name]?.[index]?.place} {...register(`${name}.${index}.place`)} />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextRow label={labels.detail} maxLength={120} error={errors[name]?.[index]?.detail} {...register(`${name}.${index}.detail`)} />
            <TextRow label="Yıllar" maxLength={40} placeholder={labels.years} error={errors[name]?.[index]?.years} {...register(`${name}.${index}.years`)} />
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => remove(index)}>Kaldır</Button>
        </fieldset>
      ))}
      {fields.length < MAX_ITEMS && (
        <Button type="button" variant="outline" onClick={() => append({ place: "", detail: "", years: "" })}>{labels.add}</Button>
      )}
    </section>
  );
}

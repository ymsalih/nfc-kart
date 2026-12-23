"use client";

import { useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { DAY_LABELS, DAYS, SHORT_DAY_LABELS } from "@/lib/week";
import { BlockEditor, type EditorForm, TextRow } from "../editor";
import type { BlockEditorProps } from "../types";
import { type ClassScheduleData, classScheduleSchema } from "./schema";

const MAX_CLASSES = 60;

export default function ClassScheduleEditor(props: BlockEditorProps<ClassScheduleData>) {
  return (
    <BlockEditor schema={classScheduleSchema} {...props}>
      {(form) => <Classes form={form} />}
    </BlockEditor>
  );
}

function Classes({ form }: { form: EditorForm<typeof classScheduleSchema> }) {
  const { register, control, formState: { errors } } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "classes" });
  return (
    <>
      <p className="text-sm text-muted-foreground">Aynı saatte birkaç gün olan dersi bir kez ekleyip günlerini işaretleyin.</p>
      {fields.map((field, index) => {
        const error = errors.classes?.[index];
        return (
          <fieldset key={field.id} className="space-y-3 rounded-md border p-4">
            <legend className="px-1 text-sm font-medium">{index + 1}. ders</legend>
            <TextRow label="Ders" maxLength={60} error={error?.name} {...register(`classes.${index}.name`)} />
            <div role="group" aria-label="Günler">
              <div className="grid grid-cols-4 gap-x-3 sm:flex sm:flex-wrap sm:gap-x-5">
                {DAYS.map((day) => (
                  <label key={day} className="flex min-h-11 items-center gap-2">
                    <input type="checkbox" value={day} aria-label={DAY_LABELS[day]} className="size-5 accent-primary" {...register(`classes.${index}.days`)} />
                    {SHORT_DAY_LABELS[day]}
                  </label>
                ))}
              </div>
              {error?.days && <p className="text-sm font-medium text-destructive">{error.days.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <TextRow label="Başlangıç" type="time" error={error?.start} {...register(`classes.${index}.start`)} />
              <TextRow label="Bitiş (isteğe bağlı)" type="time" error={error?.end} {...register(`classes.${index}.end`, { setValueAs: (value: string | null) => value || null })} />
            </div>
            <TextRow label="Eğitmen (isteğe bağlı)" maxLength={60} error={error?.trainer} {...register(`classes.${index}.trainer`)} />
            <Button type="button" variant="outline" size="sm" onClick={() => remove(index)}>Dersi kaldır</Button>
          </fieldset>
        );
      })}
      {fields.length < MAX_CLASSES && (
        <Button type="button" variant="outline" className="mr-3" onClick={() => append({ name: "", days: [], start: "", end: null, trainer: "" })}>Ders ekle</Button>
      )}
    </>
  );
}

"use client";

import { useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { BlockEditor, type EditorForm, TextRow } from "../editor";
import type { BlockEditorProps } from "../types";
import { type TeamData, teamSchema } from "./schema";

const MAX_MEMBERS = 20;

export default function TeamEditor(props: BlockEditorProps<TeamData>) {
  return (
    <BlockEditor schema={teamSchema} {...props}>
      {(form) => <Members form={form} />}
    </BlockEditor>
  );
}

function Members({ form }: { form: EditorForm<typeof teamSchema> }) {
  const { register, control, formState: { errors } } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "members" });
  return (
    <>
      {fields.map((field, index) => (
        <fieldset key={field.id} className="space-y-3 rounded-md border p-4">
          <legend className="px-1 text-sm font-medium">{index + 1}. kişi</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextRow label="Ad" maxLength={80} error={errors.members?.[index]?.name} {...register(`members.${index}.name`)} />
            <TextRow label="Görev" maxLength={60} error={errors.members?.[index]?.role} {...register(`members.${index}.role`)} />
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => remove(index)}>Kişiyi kaldır</Button>
        </fieldset>
      ))}
      {fields.length < MAX_MEMBERS && (
        <Button type="button" variant="outline" className="mr-3" onClick={() => append({ name: "", role: "" })}>Kişi ekle</Button>
      )}
    </>
  );
}

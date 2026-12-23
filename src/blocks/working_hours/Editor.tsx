"use client";

import { useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { DAY_LABELS, DAYS } from "@/lib/week";
import { BlockEditor, type EditorForm } from "../editor";
import type { BlockEditorProps } from "../types";
import { type WorkingHoursData, workingHoursSchema } from "./schema";

const DEFAULT_HOURS = { open: "09:00", close: "18:00" };

export default function WorkingHoursEditor(props: BlockEditorProps<WorkingHoursData>) {
  return (
    <BlockEditor schema={workingHoursSchema} {...props}>
      {(form) => <Week form={form} />}
    </BlockEditor>
  );
}

function Week({ form }: { form: EditorForm<typeof workingHoursSchema> }) {
  const { control, setValue, formState: { errors } } = form;
  const days = useWatch({ control, name: "days" });
  const change = (day: (typeof DAYS)[number], value: { open: string; close: string } | null) =>
    setValue(`days.${day}`, value, { shouldDirty: true, shouldValidate: true });

  return (
    <>
      <ul className="divide-y border-y">
        {DAYS.map((day) => {
          const hours = days[day];
          return (
            <li key={day} className="flex min-h-15 flex-wrap items-center gap-x-4 gap-y-2 py-2">
              <label className="flex min-h-11 w-36 items-center gap-3">
                <Checkbox className="size-5" checked={hours !== null} onCheckedChange={(checked) => change(day, checked === true ? DEFAULT_HOURS : null)} />
                {DAY_LABELS[day]}
              </label>
              {hours ? (
                <span className="flex items-center gap-2">
                  <Input type="time" className="w-32" aria-label={`${DAY_LABELS[day]} açılış`} aria-invalid={Boolean(errors.days?.[day])}
                    value={hours.open} onChange={(event) => change(day, { ...hours, open: event.target.value })} />
                  –
                  <Input type="time" className="w-32" aria-label={`${DAY_LABELS[day]} kapanış`} aria-invalid={Boolean(errors.days?.[day])}
                    value={hours.close} onChange={(event) => change(day, { ...hours, close: event.target.value })} />
                </span>
              ) : (
                <span className="text-muted-foreground">Kapalı</span>
              )}
            </li>
          );
        })}
      </ul>
      <Button type="button" variant="outline" className="mr-3" onClick={() => (["tue", "wed", "thu", "fri"] as const).forEach((day) => change(day, days.mon))}>
        Pazartesiyi hafta içine uygula
      </Button>
    </>
  );
}

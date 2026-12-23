"use client";

import { BlockEditor, TextAreaRow } from "../editor";
import type { BlockEditorProps } from "../types";
import { type AboutData, aboutSchema } from "./schema";

export default function AboutEditor(props: BlockEditorProps<AboutData>) {
  return (
    <BlockEditor schema={aboutSchema} {...props}>
      {({ register, formState: { errors } }) => (
        <TextAreaRow
          label="Tanıtım yazısı" hint="Ne iş yaptığınızı birkaç cümleyle anlatın. En fazla 600 karakter."
          rows={6} maxLength={600} error={errors.text} {...register("text")}
        />
      )}
    </BlockEditor>
  );
}

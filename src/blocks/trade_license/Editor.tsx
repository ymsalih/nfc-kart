"use client";

import { BlockEditor, TextRow } from "../editor";
import type { BlockEditorProps } from "../types";
import { type TradeLicenseData, tradeLicenseSchema } from "./schema";

export default function TradeLicenseEditor(props: BlockEditorProps<TradeLicenseData>) {
  return (
    <BlockEditor schema={tradeLicenseSchema} {...props}>
      {({ register, formState: { errors } }) => (
        <>
          <TextRow label="Belge numarası" maxLength={30} error={errors.number} {...register("number")} />
          <TextRow label="Belgedeki işletme adı" maxLength={160} error={errors.businessName} {...register("businessName")} />
        </>
      )}
    </BlockEditor>
  );
}

"use client";

import { BlockEditor, TextAreaRow, TextRow, urlValue } from "../editor";
import type { BlockEditorProps } from "../types";
import { type LocationData, locationSchema } from "./schema";

export default function LocationEditor(props: BlockEditorProps<LocationData>) {
  return (
    <BlockEditor schema={locationSchema} {...props}>
      {({ register, formState: { errors } }) => (
        <>
          <TextAreaRow
            label="Adres" rows={3} maxLength={300} error={errors.address} {...register("address")}
            hint="Bir ofise bağlıysanız boş bırakın, ofisin adresi görünür."
          />
          <TextRow
            label="Harita linki" inputMode="url" error={errors.mapsUrl} {...register("mapsUrl", urlValue)}
            hint="Boş bırakırsanız yol tarifi yazdığınız adrese göre açılır."
          />
        </>
      )}
    </BlockEditor>
  );
}

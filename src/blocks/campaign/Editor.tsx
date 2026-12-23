"use client";

import { BlockEditor, TextAreaRow, TextRow } from "../editor";
import type { BlockEditorProps } from "../types";
import { type CampaignData, campaignSchema } from "./schema";

export default function CampaignEditor(props: BlockEditorProps<CampaignData>) {
  return (
    <BlockEditor schema={campaignSchema} {...props}>
      {({ register, formState: { errors } }) => (
        <>
          <TextRow label="Başlık" maxLength={80} error={errors.title} {...register("title")} />
          <TextAreaRow label="Metin" rows={3} maxLength={240} error={errors.text} {...register("text")} />
          <TextRow
            label="Son gün" type="date" hint="Bu günden sonra duyuru kendiliğinden kaybolur. Boş bırakırsanız kalır."
            error={errors.endsOn} {...register("endsOn", { setValueAs: (value) => value || null })}
          />
        </>
      )}
    </BlockEditor>
  );
}

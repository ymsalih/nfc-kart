"use client";

import { BlockEditor, TextRow, urlValue } from "../editor";
import type { BlockEditorProps } from "../types";
import { type GoogleReviewData, googleReviewSchema } from "./schema";

export default function GoogleReviewEditor(props: BlockEditorProps<GoogleReviewData>) {
  return (
    <BlockEditor schema={googleReviewSchema} {...props}>
      {({ register, formState: { errors } }) => (
        <TextRow
          label="Google yorum linki" inputMode="url" error={errors.url} {...register("url", urlValue)}
          hint="Google İşletme Profili'nde “Yorum iste” düğmesinin verdiği link."
        />
      )}
    </BlockEditor>
  );
}

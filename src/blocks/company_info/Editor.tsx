"use client";

import { BlockEditor, TextAreaRow, TextRow } from "../editor";
import type { BlockEditorProps } from "../types";
import { type CompanyInfoData, companyInfoSchema } from "./schema";

export default function CompanyInfoEditor(props: BlockEditorProps<CompanyInfoData>) {
  return (
    <BlockEditor schema={companyInfoSchema} {...props}>
      {({ register, formState: { errors } }) => (
        <>
          <TextRow label="Ticari unvan" maxLength={160} error={errors.legalName} {...register("legalName")} />
          <TextRow label="Vergi dairesi" maxLength={80} error={errors.taxOffice} {...register("taxOffice")} />
          <TextRow
            label="Vergi numarası" inputMode="numeric" maxLength={11} error={errors.taxNumber} {...register("taxNumber")}
            hint="Şahıs şirketiyseniz boş bırakın: sizin vergi numaranız T.C. kimlik numaranızdır."
          />
          <TextAreaRow
            label="Sevkiyat bölgeleri" rows={2} maxLength={300} placeholder="Marmara ve Ege, haftada iki gün"
            error={errors.regions} {...register("regions")}
          />
        </>
      )}
    </BlockEditor>
  );
}

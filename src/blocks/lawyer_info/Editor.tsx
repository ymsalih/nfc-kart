"use client";

import { BlockEditor, TextAreaRow, TextRow } from "../editor";
import type { BlockEditorProps } from "../types";
import { type LawyerInfoData, lawyerInfoSchema } from "./schema";

export default function LawyerInfoEditor(props: BlockEditorProps<LawyerInfoData>) {
  return (
    <BlockEditor schema={lawyerInfoSchema} {...props}>
      {({ register, formState: { errors } }) => (
        <>
          <TextRow label="Baro" placeholder="İzmir Barosu" maxLength={80} error={errors.barAssociation} {...register("barAssociation")} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextRow label="Baro sicil numarası" inputMode="numeric" maxLength={10} error={errors.barNumber} {...register("barNumber")} />
            <TextRow label="TBB sicil numarası" inputMode="numeric" maxLength={10} error={errors.unionNumber} {...register("unionNumber")} />
          </div>
          <TextRow
            label="Akademik unvan" placeholder="Doç. Dr." maxLength={40} hint="Yalnızca hukuk alanındaysa yazın."
            error={errors.academicTitle} {...register("academicTitle")}
          />
          <TextRow
            label="Mesleğe başlama tarihi" type="date" error={errors.startedOn}
            {...register("startedOn", { setValueAs: (value) => value || null })}
          />
          <TextRow label="Mezun olduğunuz üniversite" maxLength={160} error={errors.university} {...register("university")} />
          <TextRow label="Yabancı dil" placeholder="İngilizce, Almanca" maxLength={120} error={errors.languages} {...register("languages")} />
          <TextAreaRow
            label="Faaliyet alanları" rows={5} maxLength={800} placeholder={"İş hukuku\nAile hukuku"}
            hint="Her satıra bir alan yazın. Uzmanlık belirten ifadeler kabul edilmez." error={errors.areas} {...register("areas")}
          />
          <TextRow label="E-posta" type="email" hint="Sayfanızda görünür." error={errors.email} {...register("email")} />
          <TextRow label="KEP adresi" type="email" hint="Sayfanızda görünür." error={errors.kep} {...register("kep")} />
        </>
      )}
    </BlockEditor>
  );
}

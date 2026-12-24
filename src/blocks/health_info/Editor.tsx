"use client";

import { BlockEditor, TextAreaRow, TextRow } from "../editor";
import type { BlockEditorProps } from "../types";
import { type HealthInfoData, healthInfoSchema } from "./schema";

export default function HealthInfoEditor(props: BlockEditorProps<HealthInfoData>) {
  return (
    <BlockEditor schema={healthInfoSchema} {...props}>
      {({ register, formState: { errors } }) => (
        <>
          <TextRow
            label="Uzmanlık" placeholder="İç hastalıkları" maxLength={120} hint="Yalnızca diplomanızda yazan uzmanlık. Kurs ya da sertifika uzmanlık olarak yazılamaz."
            error={errors.specialty} {...register("specialty")}
          />
          <TextRow label="Yan dal" placeholder="Gastroenteroloji" maxLength={120} error={errors.subspecialty} {...register("subspecialty")} />
          <TextRow label="Akademik unvan" placeholder="Doç. Dr." maxLength={60} error={errors.academicTitle} {...register("academicTitle")} />
          <TextRow label="Mezun olduğunuz üniversite" maxLength={160} error={errors.university} {...register("university")} />
          <TextRow label="Yabancı dil" placeholder="İngilizce, Almanca" maxLength={120} error={errors.languages} {...register("languages")} />
          <TextAreaRow
            label="Eğitim ve belgeler" rows={4} maxLength={800} hint="Her satıra bir tane yazın. Sertifikanız varsa Sağlık Bakanlığı'nca tescilli olmalı."
            error={errors.trainings} {...register("trainings")}
          />
          <TextAreaRow label="Üyelikler" rows={3} maxLength={800} hint="Her satıra bir dernek ya da kuruluş yazın." error={errors.memberships} {...register("memberships")} />
        </>
      )}
    </BlockEditor>
  );
}

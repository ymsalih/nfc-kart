import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);

/** Yalnızca Sağlık Hizmetlerinde Tanıtım Yönetmeliği'nin kişisel bilgi olarak saydıkları (SPEC 12, madde 22). */
export const healthInfoSchema = z.object({
  specialty: text(120),
  subspecialty: text(120),
  academicTitle: text(60),
  university: text(160),
  languages: text(120),
  /** Her satır bir belge ya da eğitim. */
  trainings: text(800),
  /** Her satır bir dernek ya da kuruluş. */
  memberships: text(800),
});
export type HealthInfoData = z.infer<typeof healthInfoSchema>;

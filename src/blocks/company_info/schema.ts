import { z } from "zod";

export const companyInfoSchema = z.object({
  legalName: z.string().trim().max(160),
  taxOffice: z.string().trim().max(80),
  /** Yalnızca 10 haneli vergi numarası. 11 haneli olan T.C. kimlik numarasıdır, yayımlanmaz. */
  taxNumber: z.string().trim().regex(/^(\d{10})?$/, "10 haneli vergi numarasını yazın. T.C. kimlik numaranızı yazmayın, sayfada herkes görür."),
  regions: z.string().trim().max(300),
});
export type CompanyInfoData = z.infer<typeof companyInfoSchema>;

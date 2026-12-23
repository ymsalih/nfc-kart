import { z } from "zod";
import { claimMessage, findClaim } from "./claims";

const fact = (max: number) =>
  z.string().trim().max(max).superRefine((value, ctx) => {
    const claim = findClaim(value);
    if (claim) ctx.addIssue({ code: "custom", message: claimMessage(claim) });
  });

const registryNumber = z.string().trim().regex(/^\d{0,10}$/, "Yalnızca rakam yazın.");
const email = z.union([z.literal(""), z.email("Geçerli bir e-posta adresi yazın.").max(254)]);

export const lawyerInfoSchema = z.object({
  academicTitle: fact(40),
  barAssociation: fact(80),
  barNumber: registryNumber,
  /** Türkiye Barolar Birliği sicil numarası. */
  unionNumber: registryNumber,
  startedOn: z.iso.date().nullable(),
  university: fact(160),
  languages: fact(120),
  /** Her satır bir alan. */
  areas: fact(800),
  email,
  /** Kayıtlı elektronik posta. */
  kep: email,
});
export type LawyerInfoData = z.infer<typeof lawyerInfoSchema>;

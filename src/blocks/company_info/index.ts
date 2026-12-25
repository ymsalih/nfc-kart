import { Building2 } from "lucide-react";
import { defineBlock } from "../types";
import { companyInfoSchema } from "./schema";
import { CompanyInfoView } from "./View";

export const companyInfo = defineBlock({
  type: "company_info",
  version: 1,
  label: "Firma bilgileri",
  nav: "Firma",
  description: "Ticari unvan, vergi bilgisi ve sevkiyat yaptığınız bölgeler.",
  icon: Building2,
  schema: companyInfoSchema,
  defaults: { legalName: "", taxOffice: "", taxNumber: "", regions: "" },
  isEmpty: (data) => Object.values(data).every((value) => !value),
  View: CompanyInfoView,
});

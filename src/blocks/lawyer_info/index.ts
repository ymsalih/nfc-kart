import { Scale } from "lucide-react";
import { defineBlock } from "../types";
import { lawyerInfoSchema } from "./schema";
import { LawyerInfoView } from "./View";

export const lawyerInfo = defineBlock({
  type: "lawyer_info",
  version: 1,
  label: "Avukat bilgileri",
  nav: "Meslek bilgileri",
  description: "Baro, sicil numaraları, faaliyet alanları ve yazışma adresi.",
  icon: Scale,
  schema: lawyerInfoSchema,
  defaults: {
    academicTitle: "", barAssociation: "", barNumber: "", unionNumber: "", startedOn: null,
    university: "", languages: "", areas: "", email: "", kep: "",
  },
  isEmpty: (data) => !Object.values(data).some(Boolean),
  View: LawyerInfoView,
});

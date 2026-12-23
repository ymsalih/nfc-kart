import { Scale } from "lucide-react";
import { defineBlock } from "../types";
import { lawyerInfoSchema } from "./schema";
import { LawyerInfoView } from "./View";

export const lawyerInfo = defineBlock({
  type: "lawyer_info",
  version: 1,
  label: "Avukat bilgileri",
  description: "Baro, baro sicil ve TBB sicil numarası gerekli, diğerleri isteğe bağlı.",
  icon: Scale,
  schema: lawyerInfoSchema,
  defaults: {
    academicTitle: "", barAssociation: "", barNumber: "", unionNumber: "", startedOn: null,
    university: "", languages: "", areas: "", email: "", kep: "",
  },
  // Üçü dolu değilse eksik sayılır, sayfa yayına alınamaz.
  isEmpty: (data) => !data.barAssociation || !data.barNumber || !data.unionNumber,
  View: LawyerInfoView,
});

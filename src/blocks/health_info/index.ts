import { Stethoscope } from "lucide-react";
import { defineBlock } from "../types";
import { healthInfoSchema } from "./schema";
import { HealthInfoView } from "./View";

export const healthInfo = defineBlock({
  type: "health_info",
  version: 1,
  label: "Meslek bilgileri",
  description: "Uzmanlık, akademik unvan, okul, eğitimler ve üyelikler.",
  icon: Stethoscope,
  schema: healthInfoSchema,
  defaults: { specialty: "", subspecialty: "", academicTitle: "", university: "", languages: "", trainings: "", memberships: "" },
  isEmpty: (data) => !Object.values(data).some(Boolean),
  View: HealthInfoView,
});

import { GraduationCap } from "lucide-react";
import { defineBlock } from "../types";
import { careerSchema } from "./schema";
import { CareerView } from "./View";

export const career = defineBlock({
  type: "career",
  version: 1,
  label: "İş ve okul",
  description: "Çalıştığınız yerler ve okuduğunuz okullar.",
  icon: GraduationCap,
  schema: careerSchema,
  defaults: { jobs: [], schools: [] },
  isEmpty: (data) => data.jobs.length === 0 && data.schools.length === 0,
  View: CareerView,
});

import { Clock } from "lucide-react";
import { defineBlock } from "../types";
import { DAYS } from "@/lib/week";
import { workingHoursSchema } from "./schema";
import { WorkingHoursView } from "./View";

export const workingHours = defineBlock({
  type: "working_hours",
  version: 1,
  label: "Çalışma saatleri",
  nav: "Saatler",
  description: "Haftalık saatleriniz. Sayfada şu an açık olup olmadığınız da görünür.",
  icon: Clock,
  schema: workingHoursSchema,
  defaults: { days: { mon: null, tue: null, wed: null, thu: null, fri: null, sat: null, sun: null } },
  isEmpty: (data) => DAYS.every((day) => data.days[day] === null),
  isRow: true,
  View: WorkingHoursView,
});

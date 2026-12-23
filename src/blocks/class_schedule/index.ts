import { CalendarDays } from "lucide-react";
import { defineBlock } from "../types";
import { classScheduleSchema } from "./schema";
import { ClassScheduleView } from "./View";

export const classSchedule = defineBlock({
  type: "class_schedule",
  version: 1,
  label: "Ders programı",
  description: "Haftalık dersler. Ziyaretçi önce bugünün derslerini görür.",
  icon: CalendarDays,
  schema: classScheduleSchema,
  defaults: { classes: [] },
  isEmpty: (data) => data.classes.length === 0,
  View: ClassScheduleView,
});

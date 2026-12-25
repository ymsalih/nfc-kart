import { ListChecks } from "lucide-react";
import { defineBlock } from "../types";
import { servicesSchema } from "./schema";
import { ServicesView } from "./View";

export const services = defineBlock({
  type: "services",
  version: 1,
  label: "Hizmetler ve fiyatlar",
  nav: "Hizmetler",
  description: "Hizmetleriniz, süreleri ve fiyatları.",
  icon: ListChecks,
  schema: servicesSchema,
  defaults: { items: [] },
  isEmpty: (data) => data.items.length === 0,
  View: ServicesView,
});

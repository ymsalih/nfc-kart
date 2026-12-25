import { PhoneIncoming } from "lucide-react";
import { defineBlock } from "../types";
import { leadFormSchema } from "./schema";
import { LeadFormView } from "./View";

export const leadForm = defineBlock({
  type: "lead_form",
  version: 1,
  label: "Numara bırakma",
  nav: "Numara bırak",
  description: "Ziyaretçi numarasını bırakır, panelinizde görürsünüz.",
  icon: PhoneIncoming,
  schema: leadFormSchema,
  defaults: {},
  isEmpty: () => false,
  isAvailable: (context) => Boolean(context.leadForm),
  View: LeadFormView,
});

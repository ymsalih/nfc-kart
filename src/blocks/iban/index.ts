import { Landmark } from "lucide-react";
import { defineBlock } from "../types";
import { ibanSchema } from "./schema";
import { IbanView } from "./View";

export const iban = defineBlock({
  type: "iban",
  version: 1,
  label: "IBAN",
  description: "Hesap adı ve IBAN, ziyaretçi düğmeye basınca görünür. IBAN eklenmemişse bölüm sayfada yer almaz.",
  icon: Landmark,
  schema: ibanSchema,
  defaults: {},
  isEmpty: () => false,
  isAvailable: (context) => Boolean(context.revealIbans),
  View: IbanView,
});

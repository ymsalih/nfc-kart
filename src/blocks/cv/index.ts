import { FileText } from "lucide-react";
import { defineBlock } from "../types";
import { cvSchema } from "./schema";
import { CvView } from "./View";

export const cv = defineBlock({
  type: "cv",
  version: 1,
  label: "CV",
  description: "Ziyaretçi düğmeye basınca CV'niz PDF olarak açılır. CV yüklenmemişse bölüm sayfada yer almaz.",
  icon: FileText,
  schema: cvSchema,
  defaults: {},
  isEmpty: () => false,
  isAvailable: (context) => Boolean(context.cvHref),
  View: CvView,
});

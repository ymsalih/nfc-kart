import { BadgeCheck } from "lucide-react";
import { defineBlock } from "../types";
import { tradeLicenseSchema } from "./schema";
import { TradeLicenseView } from "./View";

export const tradeLicense = defineBlock({
  type: "trade_license",
  version: 1,
  label: "Yetki belgesi",
  description: "Yetki belgenizin numarası ve üzerindeki işletme adı.",
  icon: BadgeCheck,
  schema: tradeLicenseSchema,
  defaults: { number: "", businessName: "" },
  // İkisi de dolu değilse eksik sayılır, zorunlu olduğu sektörde yayına engel olur.
  isEmpty: (data) => !data.number || !data.businessName,
  isRow: true,
  View: TradeLicenseView,
});

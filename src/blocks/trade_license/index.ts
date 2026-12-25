import { BadgeCheck } from "lucide-react";
import { defineBlock } from "../types";
import { tradeLicenseSchema } from "./schema";
import { TradeLicenseView } from "./View";

export const tradeLicense = defineBlock({
  type: "trade_license",
  version: 1,
  label: "Yetki belgesi",
  nav: false,
  description: "Yetki belgenizin numarası ve üzerindeki işletme adı.",
  icon: BadgeCheck,
  schema: tradeLicenseSchema,
  defaults: { number: "", businessName: "" },
  isEmpty: (data) => !data.number && !data.businessName,
  isRow: true,
  View: TradeLicenseView,
});

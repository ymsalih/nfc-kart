import { Layers } from "lucide-react";
import { defineBlock } from "../types";
import { packagesSchema } from "./schema";
import { PackagesView } from "./View";

export const packages = defineBlock({
  type: "packages",
  version: 1,
  label: "Paketler",
  description: "Üyelik ya da seans paketleri: süresi, fiyatı ve içeriği.",
  icon: Layers,
  schema: packagesSchema,
  defaults: { items: [] },
  isEmpty: (data) => data.items.length === 0,
  View: PackagesView,
});

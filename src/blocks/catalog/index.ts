import { Package } from "lucide-react";
import { defineBlock } from "../types";
import { catalogSchema } from "./schema";
import { CatalogView } from "./View";

export const catalog = defineBlock({
  type: "catalog",
  version: 1,
  label: "Ürün kataloğu",
  nav: "Ürünler",
  description: "En fazla 50 ürün. Ziyaretçi ürünleri işaretleyip WhatsApp'tan sorar.",
  icon: Package,
  schema: catalogSchema,
  defaults: { items: [], catalogUrl: null },
  isEmpty: (data) => data.items.length === 0 && !data.catalogUrl,
  View: CatalogView,
});

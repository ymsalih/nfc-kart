import { Link2 } from "lucide-react";
import { defineBlock } from "../types";
import { listingLinksSchema } from "./schema";
import { ListingLinksView } from "./View";

export const listingLinks = defineBlock({
  type: "listing_links",
  version: 1,
  label: "İlan linkleri",
  description: "İlanlarınızın bulunduğu sayfalara en fazla 6 link.",
  icon: Link2,
  schema: listingLinksSchema,
  defaults: { links: [] },
  isEmpty: (data) => data.links.length === 0,
  isAvailable: (context) => context.externalLinks,
  View: ListingLinksView,
});

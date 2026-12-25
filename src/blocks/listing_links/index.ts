import { Link2 } from "lucide-react";
import { defineBlock } from "../types";
import { listingLinksSchema } from "./schema";
import { ListingLinksView } from "./View";

export const listingLinks = defineBlock({
  type: "listing_links",
  version: 1,
  label: "İlan linkleri",
  nav: "İlanlar",
  description: "Sahibinden mağazanız ve ilanlarınızın bulunduğu diğer sayfalar.",
  icon: Link2,
  schema: listingLinksSchema,
  defaults: { sahibinden: null, links: [] },
  isEmpty: (data) => !data.sahibinden && data.links.length === 0,
  isAvailable: (context) => context.externalLinks,
  View: ListingLinksView,
});

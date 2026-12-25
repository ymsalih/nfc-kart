import { Link2 } from "lucide-react";
import { toAccounts } from "../social/accounts";
import { defineBlock } from "../types";
import { filledAccounts, linksSchema } from "./schema";
import { LinksView } from "./View";

export const links = defineBlock({
  type: "links",
  version: 1,
  label: "Bağlantılar",
  description: "LinkedIn, GitHub, web siteniz ve istediğiniz başka adresler.",
  icon: Link2,
  schema: linksSchema,
  defaults: { accounts: { linkedin: "", github: "", instagram: "", x: "" }, website: null, links: [] },
  isEmpty: (data) => filledAccounts(data).length === 0 && !data.website && data.links.length === 0,
  inherit: (data, organization) => (data.website ? data : { ...data, website: organization.website }),
  isAvailable: (context) => context.externalLinks,
  accounts: (data) => toAccounts(filledAccounts(data), data.website),
  View: LinksView,
});

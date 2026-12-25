import { Share2 } from "lucide-react";
import { defineBlock } from "../types";
import { toAccounts } from "./accounts";
import { filledAccounts, socialSchema } from "./schema";
import { SocialView } from "./View";

export const social = defineBlock({
  type: "social",
  version: 1,
  label: "Sosyal medya",
  description: "Hesaplarınız, web siteniz ve en fazla 3 özel link.",
  icon: Share2,
  schema: socialSchema,
  defaults: {
    accounts: { instagram: "", tiktok: "", facebook: "", youtube: "", x: "", linkedin: "", telegram: "" },
    website: null,
    links: [],
  },
  isEmpty: (data) => filledAccounts(data).length === 0 && !data.website && data.links.length === 0,
  inherit: (data, organization) => (data.website ? data : { ...data, website: organization.website }),
  isAvailable: (context) => context.externalLinks,
  accounts: (data) => toAccounts(filledAccounts(data), data.website),
  View: SocialView,
});

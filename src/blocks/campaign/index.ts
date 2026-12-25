import { Megaphone } from "lucide-react";
import { defineBlock } from "../types";
import { campaignEnd, campaignSchema } from "./schema";
import { CampaignView } from "./View";

export const campaign = defineBlock({
  type: "campaign",
  version: 1,
  label: "Duyuru",
  nav: false,
  description: "Kısa bir duyuru. Bitiş tarihi verirseniz kendiliğinden kaybolur.",
  icon: Megaphone,
  schema: campaignSchema,
  defaults: { title: "", text: "", endsOn: null },
  isEmpty: (data, now) =>
    (!data.title && !data.text) || (data.endsOn !== null && now > campaignEnd(data.endsOn)),
  View: CampaignView,
});

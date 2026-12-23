import { UserRound } from "lucide-react";
import { defineBlock } from "../types";
import { aboutSchema } from "./schema";
import { AboutView } from "./View";

export const about = defineBlock({
  type: "about",
  version: 1,
  label: "Hakkımda",
  description: "Kendinizi birkaç cümleyle tanıtın.",
  icon: UserRound,
  schema: aboutSchema,
  defaults: { text: "" },
  isEmpty: (data) => !data.text,
  View: AboutView,
});

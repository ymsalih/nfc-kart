import { UsersRound } from "lucide-react";
import { defineBlock } from "../types";
import { teamSchema } from "./schema";
import { TeamView } from "./View";

export const team = defineBlock({
  type: "team",
  version: 1,
  label: "Çalışanlar",
  nav: "Ekip",
  description: "Birlikte çalıştığınız kişilerin adı ve görevi.",
  icon: UsersRound,
  schema: teamSchema,
  defaults: { members: [] },
  isEmpty: (data) => data.members.length === 0,
  View: TeamView,
});

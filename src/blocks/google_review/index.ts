import { MessageSquareText } from "lucide-react";
import { defineBlock } from "../types";
import { googleReviewSchema } from "./schema";
import { GoogleReviewView } from "./View";

export const googleReview = defineBlock({
  type: "google_review",
  version: 1,
  label: "Google yorumu",
  nav: false,
  description: "Ziyaretçiyi Google yorum sayfanıza götüren düğme.",
  icon: MessageSquareText,
  schema: googleReviewSchema,
  defaults: { url: null },
  isEmpty: (data) => !data.url,
  isAvailable: (context) => context.externalLinks,
  isRow: true,
  View: GoogleReviewView,
});

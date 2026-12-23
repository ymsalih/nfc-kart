import { Star } from "lucide-react";
import type { BlockViewProps } from "../types";
import { InfoRow } from "../ui";
import type { GoogleReviewData } from "./schema";

export function GoogleReviewView({ data }: BlockViewProps<GoogleReviewData>) {
  if (!data.url) return null;
  return <InfoRow icon={Star} label="Memnun kaldınız mı?" href={data.url}>Google&apos;da yorum yazın</InfoRow>;
}

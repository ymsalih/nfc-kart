import { MapPin } from "lucide-react";
import type { BlockViewProps } from "../types";
import { InfoRow } from "../ui";
import type { LocationData } from "./schema";

export function LocationView({ data, context }: BlockViewProps<LocationData>) {
  // Yalnızca harita linki yazılmış, bu sayfada da dış link yasak: gösterecek bir şey yok.
  if (!data.address && !context.externalLinks) return null;
  const mapsUrl =
    data.mapsUrl ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.address)}`;
  return (
    <InfoRow icon={MapPin} label={context.externalLinks ? "Yol tarifi al" : "Adres"} href={context.externalLinks ? mapsUrl : undefined}>
      {data.address || "Haritada aç"}
    </InfoRow>
  );
}

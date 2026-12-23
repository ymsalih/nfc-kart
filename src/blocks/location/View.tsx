import { Navigation } from "lucide-react";
import type { BlockViewProps } from "../types";
import { BlockSection, externalLinkProps, secondaryButtonClass } from "../ui";
import type { LocationData } from "./schema";

export function LocationView({ data, context }: BlockViewProps<LocationData>) {
  const mapsUrl =
    data.mapsUrl ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.address)}`;
  return (
    <BlockSection title="Adres">
      {data.address && (
        <address className="max-w-prose leading-relaxed whitespace-pre-line text-(--ink) not-italic">
          {data.address}
        </address>
      )}
      {context.externalLinks && (
        <a href={mapsUrl} {...externalLinkProps} className={`${secondaryButtonClass} mt-4`}>
          <Navigation aria-hidden className="size-5" />
          Yol tarifi al
        </a>
      )}
    </BlockSection>
  );
}

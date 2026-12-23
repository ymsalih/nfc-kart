import { MapPin } from "lucide-react";
import { defineBlock } from "../types";
import { locationSchema } from "./schema";
import { LocationView } from "./View";

export const location = defineBlock({
  type: "location",
  version: 1,
  label: "Adres",
  description: "Adresiniz ve yol tarifi düğmesi. Boş bırakırsanız ofisinizin adresi görünür.",
  icon: MapPin,
  schema: locationSchema,
  defaults: { address: "", mapsUrl: null },
  isEmpty: (data) => !data.address && !data.mapsUrl,
  inherit: (data, organization) =>
    data.address || data.mapsUrl
      ? data
      : { address: organization.address ?? "", mapsUrl: organization.mapsUrl },
  isRow: true,
  View: LocationView,
});

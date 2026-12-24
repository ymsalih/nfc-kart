import { BadgeCheck } from "lucide-react";
import type { BlockViewProps } from "../types";
import { InfoRow } from "../ui";
import type { TradeLicenseData } from "./schema";

export function TradeLicenseView({ data }: BlockViewProps<TradeLicenseData>) {
  return (
    <InfoRow icon={BadgeCheck} label={data.number ? "Yetki belgesi numarası" : "Yetki belgesi"}>
      {data.number && <span className="font-semibold break-all">{data.number}</span>}
      {data.number && data.businessName && "\n"}
      {data.businessName}
    </InfoRow>
  );
}

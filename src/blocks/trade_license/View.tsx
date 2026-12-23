import { BadgeCheck } from "lucide-react";
import type { BlockViewProps } from "../types";
import { InfoRow } from "../ui";
import type { TradeLicenseData } from "./schema";

export function TradeLicenseView({ data }: BlockViewProps<TradeLicenseData>) {
  return (
    <InfoRow icon={BadgeCheck} label="Yetki belgesi numarası">
      <span className="font-semibold break-all">{data.number}</span>
      {"\n"}{data.businessName}
    </InfoRow>
  );
}

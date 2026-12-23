import type { BlockViewProps } from "../types";
import { BlockSection } from "../ui";
import type { TradeLicenseData } from "./schema";

export function TradeLicenseView({ data }: BlockViewProps<TradeLicenseData>) {
  return (
    <BlockSection title="Yetki belgesi">
      <dl className="space-y-3 text-(--ink)">
        <div>
          <dt className="text-sm text-(--muted)">Belge numarası</dt>
          <dd className="text-xl font-semibold tracking-wide break-all tabular-nums">{data.number}</dd>
        </div>
        <div>
          <dt className="text-sm text-(--muted)">Belgedeki işletme adı</dt>
          <dd className="font-medium">{data.businessName}</dd>
        </div>
      </dl>
    </BlockSection>
  );
}

import type { BlockViewProps } from "../types";
import { HideAfter } from "./HideAfter";
import { campaignEnd, type CampaignData } from "./schema";

export function CampaignView({ data }: BlockViewProps<CampaignData>) {
  const end = data.endsOn ? campaignEnd(data.endsOn) : null;
  const notice = (
    <section
      aria-label="Duyuru"
      data-panel className="rounded-[1.5rem] bg-(--accent) p-5 text-(--accent-ink)"
    >
      {data.title && <h2 className="text-lg leading-snug font-semibold">{data.title}</h2>}
      {data.text && <p className="mt-1 leading-relaxed">{data.text}</p>}
      {end && (
        <p className="mt-2 text-sm">
          Son gün:{" "}
          {end.toLocaleDateString("tr-TR", { day: "numeric", month: "long", timeZone: "Europe/Istanbul" })}
        </p>
      )}
    </section>
  );
  return end ? <HideAfter time={end.getTime()}>{notice}</HideAfter> : notice;
}

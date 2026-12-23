import type { BlockViewProps } from "../types";
import { HideAfter } from "./HideAfter";
import { campaignEnd, type CampaignData } from "./schema";

export function CampaignView({ data }: BlockViewProps<CampaignData>) {
  const end = data.endsOn ? campaignEnd(data.endsOn) : null;
  const notice = (
    <section
      aria-label="Duyuru"
      className="rounded-(--radius) border-l-4 border-(--accent) bg-(--surface) px-5 py-4 text-(--ink)"
    >
      {data.title && <h2 className="font-display text-xl leading-snug">{data.title}</h2>}
      {data.text && <p className="mt-1 leading-relaxed">{data.text}</p>}
      {end && (
        <p className="mt-2 text-sm text-(--muted)">
          Son gün:{" "}
          {end.toLocaleDateString("tr-TR", { day: "numeric", month: "long", timeZone: "Europe/Istanbul" })}
        </p>
      )}
    </section>
  );
  return end ? <HideAfter time={end.getTime()}>{notice}</HideAfter> : notice;
}

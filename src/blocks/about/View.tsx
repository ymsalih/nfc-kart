import type { BlockViewProps } from "../types";
import { BlockSection } from "../ui";
import type { AboutData } from "./schema";

export function AboutView({ data }: BlockViewProps<AboutData>) {
  return (
    <BlockSection title="Hakkımda">
      <p className="max-w-prose leading-relaxed whitespace-pre-line text-(--ink)">{data.text}</p>
    </BlockSection>
  );
}

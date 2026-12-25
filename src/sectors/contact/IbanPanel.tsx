import { Landmark } from "lucide-react";
import type { CSSProperties } from "react";
import type { IbanData } from "@/blocks/iban/schema";
import { IbanView } from "@/blocks/iban/View";
import type { BlockViewProps } from "@/blocks/types";

/** IBAN bölümü kartın renginde bir pano olur. İçindeki yazı ve düğmeler renkleri buradan alır. */
const onCard = {
  "--ink": "var(--card-ink)", "--muted": "var(--card-muted)", "--accent": "var(--card-ink)", "--accent-ink": "var(--card)",
  "--surface": "var(--card-motif)", "--field-line": "var(--card-muted)", "--focus": "var(--card-ink)",
} as CSSProperties;

export function IbanPanel(props: BlockViewProps<IbanData> & { opensItself?: boolean }) {
  return (
    <div data-panel style={onCard} className="relative rounded-[1.5rem] bg-(--card) p-5 sm:p-6">
      <Landmark aria-hidden className="absolute top-5 right-5 size-6 text-(--metal) sm:top-6 sm:right-6" strokeWidth={1.5} />
      <IbanView {...props} />
    </div>
  );
}

/** IBAN'ı düğme beklemeden açılan pano. */
export const OpenIbanPanel = (props: BlockViewProps<IbanData>) => <IbanPanel {...props} opensItself />;

import type { BlockViewProps } from "../types";
import { BlockSection } from "../ui";
import { IbanReveal } from "./IbanReveal";
import type { IbanData } from "./schema";

export function IbanView({ context, opensItself }: BlockViewProps<IbanData> & { opensItself?: boolean }) {
  if (!context.revealIbans) return null;
  return (
    <BlockSection title="Havale için IBAN">
      <IbanReveal reveal={context.revealIbans} opensItself={opensItself} />
    </BlockSection>
  );
}

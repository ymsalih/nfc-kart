import type { IbanData } from "@/blocks/iban/schema";
import { IbanView } from "@/blocks/iban/View";
import type { BlockViewProps } from "@/blocks/types";

/** Kartın içindeki beyaz bölüm. IBAN düğme beklemeden açılır, ilk dokunuşta kopyalanır. */
export const IbanSheet = (props: BlockViewProps<IbanData>) => (
  <div data-panel className="mt-2 rounded-[1.25rem] bg-(--panel) p-5 text-left text-(--ink) [&_li]:rounded-none [&_li]:bg-transparent [&_li]:p-0">
    <IbanView {...props} opensItself />
  </div>
);

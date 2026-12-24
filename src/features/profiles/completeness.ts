import { blockRegistry } from "@/blocks/registry";
import type { EditableBlock } from "./edit";

type Block = Pick<EditableBlock, "type" | "isVisible" | "isEmpty">;

/** Açık ama boş bölümlerin adları. Ziyaretçi bunları görmez, kart sahibi unutmuş olabilir. */
export const emptyBlockLabels = (blocks: Block[]): string[] =>
  // Tarihi geçmiş duyuru eksik sayılmaz, yalnızca süresi dolmuştur.
  blocks.filter(({ type, isVisible, isEmpty }) => isVisible && isEmpty && type !== "campaign")
    .flatMap(({ type }) => blockRegistry.get(type)?.label ?? []);

/** Kendiliğinden dolu sayılan bölümler (form, IBAN, CV) dışında en az bir bölüm yazılmış mı. */
export const hasOwnContent = (blocks: Block[]): boolean =>
  blocks.some(({ type, isVisible, isEmpty }) => {
    const definition = blockRegistry.get(type);
    return Boolean(definition && isVisible && !isEmpty && definition.isEmpty(definition.defaults, new Date()));
  });

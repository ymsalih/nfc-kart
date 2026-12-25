import type { TemplateBlock } from "./types";

/** Bölümün sayfadaki adresi. Şeridin altında kalmasın diye `scroll-mt-20` ile birlikte kullanılır. */
export const sectionId = (type: string) => `bolum-${type}`;

export const navOf = (blocks: TemplateBlock[]) => blocks.flatMap(({ type, nav }) => (nav ? [{ id: sectionId(type), label: nav }] : []));

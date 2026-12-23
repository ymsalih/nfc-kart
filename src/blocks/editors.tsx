"use client";

import { type ComponentType, lazy } from "react";
import { blockRegistry } from "./registry";
import type { BlockEditorProps } from "./types";

/**
 * Blokların düzenleme formları, klasör adıyla bulunur: src/blocks/<type>/Editor.tsx
 * Blok tanımında durmazlar: tanımı herkese açık sayfa da okur ve formlar onun paketine girerdi.
 */
// Bloğun veri tipi burada bilinemez (types.ts'teki AnyBlockDefinition gibi).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const editors: ReadonlyMap<string, ComponentType<BlockEditorProps<any>>> = new Map(
  [...blockRegistry.keys()].map((type) => [type, lazy(() => import(`./${type}/Editor.tsx`))]),
);

export function renderBlockEditor(type: string, props: BlockEditorProps<unknown>) {
  const Editor = editors.get(type);
  return Editor ? <Editor {...props} /> : null;
}

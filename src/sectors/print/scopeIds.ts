import { cloneElement, isValidElement, type ReactNode } from "react";

/**
 * Çizimlerdeki geçiş ve kırpma adlarının (`id`, `url(#…)`) başına ek koyar. Aynı sayfada birden çok kart varken
 * "altin" adı hepsinde geçer, tarayıcı ise ilk bulduğunu kullanır.
 */
export function scopeIds(node: ReactNode, prefix: string): ReactNode {
  if (Array.isArray(node)) return node.map((child: ReactNode) => scopeIds(child, prefix));
  if (!isValidElement<Record<string, unknown>>(node)) return node;
  const { children, ...props } = node.props;
  const scoped = Object.fromEntries(Object.entries(props).flatMap(([name, value]) => {
    if (typeof value !== "string") return [];
    if (name === "id") return [[name, `${prefix}-${value}`]];
    return value.startsWith("url(#") ? [[name, value.replace("url(#", `url(#${prefix}-`)]] : [];
  }));
  const inner = scopeIds(children as ReactNode, prefix);
  // Ayrı ayrı verilen çocuklar liste sayılmaz, anahtar istemez.
  return Array.isArray(inner) ? cloneElement(node, scoped, ...(inner as ReactNode[])) : cloneElement(node, scoped, inner);
}

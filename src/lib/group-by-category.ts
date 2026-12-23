/** Kategoriler ilk geçtikleri sırayla. Kategorisizler başlıksız ve en başta. */
export function groupByCategory<T extends { category: string }>(items: T[]): { category: string; items: T[] }[] {
  const groups = new Map<string, T[]>([["", []]]);
  for (const item of items) groups.set(item.category, [...(groups.get(item.category) ?? []), item]);
  return [...groups].map(([category, list]) => ({ category, items: list })).filter((group) => group.items.length > 0);
}

import type { Service } from "./schema";

export const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} sa`, rest && `${rest} dk`].filter(Boolean).join(" ");
};

/** Kategoriler ilk geçtikleri sırayla. Kategorisizler başlıksız ve en başta. */
export function groupServices(items: Service[]): { category: string; items: Service[] }[] {
  const groups = new Map<string, Service[]>([["", []]]);
  for (const item of items) groups.set(item.category, [...(groups.get(item.category) ?? []), item]);
  return [...groups].map(([category, list]) => ({ category, items: list })).filter((group) => group.items.length > 0);
}

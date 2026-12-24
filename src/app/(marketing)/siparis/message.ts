export interface Order {
  fullName: string;
  title: string;
  company: string;
  count: string;
  note: string;
}

export const EMPTY_ORDER: Order = { fullName: "", title: "", company: "", count: "1", note: "" };

/** WhatsApp'ta hazır gelen mesaj. Boş bırakılan satır hiç yazılmaz. */
export function orderMessage({ sector, color }: { sector: string; color: string }, order: Order): string {
  const lines = [
    ["Sektör", sector], ["Karttaki ad", order.fullName], ["Unvan", order.title], ["İşletme", order.company],
    ["Renk", color], ["Adet", order.count], ["Not", order.note],
  ].flatMap(([label, value]) => (value!.trim() ? [`${label}: ${value!.trim()}`] : []));
  return ["Merhaba, kart yaptırmak istiyorum.", "", ...lines, "", "Fiyat alabilir miyim?"].join("\n");
}

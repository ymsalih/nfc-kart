// "Cubot" bir telefon markasıdır, bot sayılmaz.
const BOTS =
  /(?<!cu)bot\b|crawl|spider|slurp|preview|scan(ner)?\b|facebookexternalhit|facebookcatalog|whatsapp|skypeuri|embedly|curl|wget|python|okhttp|go-http|node-fetch|axios|lighthouse|uptime|monitor/i;

export interface Visit {
  source: "nfc" | "qr";
  device: "ios" | "android" | "other";
}

/** Sayılacak okutmayı tanır. Bot, link önizlemesi ve tarayıcının ön yüklemesi null döner. */
export function readVisit(request: Request): Visit | null {
  const userAgent = request.headers.get("user-agent") ?? "";
  const purpose = ["sec-purpose", "purpose", "x-purpose", "x-moz"].map((name) => request.headers.get(name) ?? "");
  if (request.method !== "GET" || !userAgent || BOTS.test(userAgent)) return null;
  if (/prefetch|preview|prerender/i.test(purpose.join())) return null;

  return {
    source: new URL(request.url).searchParams.get("s") === "q" ? "qr" : "nfc",
    device: /iphone|ipad|ipod/i.test(userAgent) ? "ios" : /android/i.test(userAgent) ? "android" : "other",
  };
}

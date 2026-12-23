import { after } from "next/server";
import { recordScan } from "@/features/cards/record-scan";
import { type CardTarget, resolveCard } from "@/features/cards/resolve";
import { readVisit } from "@/features/cards/visit";
import { parseCardCode } from "@/lib/card-code";

// BU ADRES BASILI KARTLARIN İÇİNDE. Asla kaldırılmaz, yeniden adlandırılmaz (SPEC, bölüm 2).

const NOTICE: Record<Exclude<CardTarget["status"], "active">, string> = {
  missing: "/kart/bulunamadi",
  unassigned: "/kart/etkin-degil",
  disabled: "/kart/kullanilamiyor",
  unreachable: "/kart/ulasilamiyor",
};

export async function GET(request: Request, { params }: RouteContext<"/k/[code]">) {
  const code = parseCardCode((await params).code);
  const target: CardTarget = code ? await resolveCard(code) : { status: "missing" };
  if (target.status !== "active") return temporaryRedirect(NOTICE[target.status]);

  const visit = readVisit(request);
  if (visit) after(() => recordScan(target, visit, request.headers));
  return temporaryRedirect(`/${target.slug}`);
}

/** 307 ve no-store: tarayıcı hedefi saklarsa aktarılan kart eski kişiye gitmeye devam eder. */
function temporaryRedirect(path: string) {
  return new Response(null, {
    status: 307,
    headers: { Location: path, "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}

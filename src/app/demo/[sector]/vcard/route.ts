import { vcardResponse } from "@/lib/vcard";
import { getSector } from "@/sectors/registry";
import { withOrganization } from "@/sectors/resolve";

export async function GET(_request: Request, { params }: RouteContext<"/demo/[sector]/vcard">) {
  const sector = getSector((await params).sector);
  if (!sector || sector.onlyIban) return new Response("Kişi bulunamadı.", { status: 404 });
  const { profile, organization } = sector.demo;
  return vcardResponse({ ...withOrganization(profile, organization), url: null }, `ornek-${sector.id}`);
}

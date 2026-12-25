import { getSiteUrl } from "@/config/site-url";
import { getPublicProfile } from "@/features/profiles/queries";
import { vcardResponse } from "@/lib/vcard";
import { getSector } from "@/sectors/registry";
import { withOrganization } from "@/sectors/resolve";

export async function GET(_request: Request, { params }: RouteContext<"/api/vcard/[slug]">) {
  const { slug } = await params;
  const lookup = await getPublicProfile(slug);
  if (lookup.status === "moved") {
    return new Response(null, { status: 307, headers: { Location: `/api/vcard/${lookup.slug}` } });
  }
  // Yalnızca IBAN gösteren sayfanın telefonu buradan da okunamaz.
  if (lookup.status === "missing" || getSector(lookup.profile.sector)?.onlyIban) return new Response("Kişi bulunamadı.", { status: 404 });

  const { profile, organization } = lookup.profile;
  return vcardResponse({ ...withOrganization(profile, organization), url: `${getSiteUrl()}/${slug}` }, slug);
}

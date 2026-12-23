import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { submitLead } from "@/features/leads/actions";
import { getPublicProfile } from "@/features/profiles/queries";
import { getSector } from "@/sectors/registry";
import { shareText, withOrganization } from "@/sectors/resolve";
import { SectorPage } from "@/sectors/SectorPage";

// Sayfa tamamı hazır olunca gönderilir: yönlendirme ve 404 gerçek HTTP yanıtıdır,
// ziyaretçi "yükleniyor" ekranı görmez.
export const ensureStatic = "navigation";
// Buraya site içinden değil karttan gelinir, anlık geçiş denetimi gerekmez.
export const instant = false;

/** Profiller ilk ziyarette üretilir. Next.js en az bir örnek ister, bu adres bilerek geçersizdir. */
export function generateStaticParams() {
  return [{ slug: "-" }];
}

async function loadPage(params: PageProps<"/[slug]">["params"]) {
  const lookup = await getPublicProfile((await params).slug);
  if (lookup.status === "moved") redirect(`/${lookup.slug}`);
  if (lookup.status === "missing") notFound();

  const sector = getSector(lookup.profile.sector);
  if (!sector) {
    console.error(`Kayıtlı olmayan sektör: ${lookup.profile.sector}`);
    notFound();
  }
  return { sector, profile: lookup.profile };
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { profile } = await loadPage(params);
  const { title, description } = shareText(withOrganization(profile.profile, profile.organization));
  return {
    title: { absolute: title },
    description,
    // Kişinin telefonu rızası olmadan arama motoruna düşmesin.
    robots: { index: false },
    openGraph: { title, description, type: "profile", locale: "tr_TR" },
  };
}

export default async function ProfilePage({ params }: PageProps<"/[slug]">) {
  const { sector, profile } = await loadPage(params);
  const { id, loadedAt, palette, organization, blocks } = profile;
  return (
    <SectorPage
      sector={sector}
      palette={palette}
      profile={profile.profile}
      organization={organization}
      blocks={blocks}
      now={loadedAt}
      leadAction={submitLead.bind(null, id)}
    />
  );
}

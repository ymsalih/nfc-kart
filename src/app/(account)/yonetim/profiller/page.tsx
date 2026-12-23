import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listProfiles, type LoginState, PROFILE_LIST_LIMIT } from "@/features/profiles/admin-queries";
import { getSector } from "@/sectors/registry";
import { PageTitle, TextLink } from "../../ui";
import { queryText, SearchForm } from "../ui";

export const metadata: Metadata = { title: "Profiller" };

const LOGIN_LABELS: Record<LoginState, string> = { none: "Davet edilmedi", pending: "Şifre belirlenmedi", ready: "Giriş yapabilir" };

export default async function ProfilesPage({ searchParams }: PageProps<"/yonetim/profiller">) {
  const search = queryText((await searchParams).ara);
  const profiles = await listProfiles({ search });
  return (
    <>
      <PageTitle action={<Button asChild><Link href="/yonetim/profiller/yeni">Yeni profil</Link></Button>}>Profiller</PageTitle>
      <SearchForm label="Ad ya da adres ara" value={search} />
      {profiles.length ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ad</TableHead>
              <TableHead>Sayfa</TableHead>
              <TableHead>Giriş</TableHead>
              <TableHead>Kart</TableHead>
              <TableHead>Sektör</TableHead>
              <TableHead>Organizasyon</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {profiles.map((profile) => (
              <TableRow key={profile.id}>
                <TableCell>
                  <TextLink href={`/yonetim/profiller/${profile.id}`}>{profile.full_name}</TextLink>
                  {profile.flaggedTerms.length > 0 && <p className="text-sm text-destructive">Sakıncalı ifade: {profile.flaggedTerms.join(", ")}</p>}
                </TableCell>
                <TableCell><Badge variant={profile.is_published ? "default" : "outline"}>{profile.is_published ? "Yayında" : "Taslak"}</Badge></TableCell>
                <TableCell>{LOGIN_LABELS[profile.login]}</TableCell>
                <TableCell>{profile.cardCount || "Yok"}</TableCell>
                <TableCell>{getSector(profile.sector)?.label ?? profile.sector}</TableCell>
                <TableCell>{profile.organization}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <p className="text-muted-foreground">{search ? "Aramaya uyan profil yok." : "Henüz profil yok. Yeni profil düğmesiyle ilkini açın."}</p>
      )}
      {profiles.length === PROFILE_LIST_LIMIT && (
        <p className="text-sm text-muted-foreground">En yeni {PROFILE_LIST_LIMIT} profil gösteriliyor. Eskiler için arama yapın.</p>
      )}
    </>
  );
}

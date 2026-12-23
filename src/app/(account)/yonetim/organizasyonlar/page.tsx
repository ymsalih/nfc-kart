import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listOrganizations } from "@/features/organizations/queries";
import { PageTitle, TextLink } from "../../ui";

export const metadata: Metadata = { title: "Organizasyonlar" };

export default async function OrganizationsPage() {
  const organizations = await listOrganizations();
  return (
    <>
      <PageTitle action={<Button asChild><Link href="/yonetim/organizasyonlar/yeni">Yeni organizasyon</Link></Button>}>Organizasyonlar</PageTitle>
      {organizations.length ? (
        <Table>
          <TableHeader>
            <TableRow><TableHead>Ad</TableHead><TableHead>Kişi</TableHead><TableHead>Adres</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {organizations.map((organization) => (
              <TableRow key={organization.id}>
                <TableCell><TextLink href={`/yonetim/organizasyonlar/${organization.id}`}>{organization.name}</TextLink></TableCell>
                <TableCell>{organization.peopleCount}</TableCell>
                <TableCell className="whitespace-normal">{organization.address}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <p className="text-muted-foreground">Henüz organizasyon yok. Birden çok çalışanı olan bir işletmeye kart satınca buradan ekleyin.</p>
      )}
    </>
  );
}

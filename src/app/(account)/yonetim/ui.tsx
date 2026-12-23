import Link from "next/link";
import type { ReactNode } from "react";
import { getSiteUrl } from "@/config/site-url";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold text-balance">{children}</h1>
      {action}
    </div>
  );
}

export function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export function SearchForm({ label, value, children }: { label: string; value: string; children?: ReactNode }) {
  return (
    <form className="flex flex-wrap items-center gap-3">
      <Input type="search" name="ara" aria-label={label} placeholder={label} defaultValue={value} className="w-full sm:w-80" />
      {children}
      <Button variant="outline">Ara</Button>
    </form>
  );
}

export const TextLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="inline-block py-1.5 font-medium underline underline-offset-4">{children}</Link>
);

/** Kart adresi kalıcıdır: yanlış adresle basılan kart kurtarılamaz. */
export function SiteAddressWarning() {
  const siteUrl = getSiteUrl();
  if (siteUrl.startsWith("https://")) return null;
  return (
    <p role="note" className="rounded-md border border-destructive p-3 text-sm">
      <strong className="text-destructive">Deneme adresi:</strong> Linkler ve QR kodları şu an {siteUrl} adresini açar.
      Bunları satılacak karta yazmayın, matbaaya göndermeyin.
    </p>
  );
}

export const queryText = (value: string | string[] | undefined) => (typeof value === "string" ? value.slice(0, 80) : "");

import type { ReactNode } from "react";
import { getSiteUrl } from "@/config/site-url";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SearchForm({ label, value, children }: { label: string; value: string; children?: ReactNode }) {
  return (
    <form className="flex flex-wrap items-center gap-3">
      <Input type="search" name="ara" aria-label={label} placeholder={label} defaultValue={value} className="w-full sm:w-80" />
      {children}
      <Button variant="outline">Ara</Button>
    </form>
  );
}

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

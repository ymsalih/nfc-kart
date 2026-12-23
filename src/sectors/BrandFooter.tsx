import { brand } from "@/config/brand";

export function BrandFooter() {
  return (
    <p className="text-sm">
      Bu kart bir{" "}
      {/* Statik link: profil sayfası gezinme kodunu yüklemesin. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="inline-block py-2 underline underline-offset-4">{brand.name}</a> ürünüdür.
    </p>
  );
}

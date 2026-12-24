import type { Metadata } from "next";
import { SectorGrid } from "../SectorGrid";

export const metadata: Metadata = { title: "Kart siparişi", description: "Mesleğinizi seçin, kartınızı adınızla görün, WhatsApp'tan fiyat alın." };

export default function OrderPage() {
  return (
    <>
      <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.03em] text-balance sm:text-[2.75rem]">Mesleğinizi seçin</h1>
      <p className="mt-3 max-w-lg text-lg leading-relaxed text-pretty text-[#4c5158]">Sonra adınızı yazar, kartınızı görür ve WhatsApp&apos;tan fiyat alırsınız.</p>
      <SectorGrid hrefPrefix="/siparis" className="mt-8 sm:mt-10" />
    </>
  );
}

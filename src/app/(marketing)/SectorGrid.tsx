import Link from "next/link";
import { getSector, sectorIds } from "@/sectors/registry";
import { SectorCard } from "./SectorCard";

/** Açık sektörlerin kartları. Seçilen sektörün örneğine ya da siparişine götürür. */
export function SectorGrid({ hrefPrefix, className = "" }: { hrefPrefix: "/demo" | "/siparis"; className?: string }) {
  return (
    <ul className={`grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-9 lg:grid-cols-4 ${className}`}>
      {sectorIds.map((id) => {
        const sector = getSector(id)!;
        return (
          <li key={id}>
            <Link href={`${hrefPrefix}/${id}`} className="block rounded-xl font-medium sm:text-lg">
              <SectorCard sector={sector} />
              <span className="flex min-h-11 items-center pt-1">{sector.label}</span>
            </Link>
          </li>
        );
      })}
      <li className="text-pretty text-[#4c5158] sm:text-lg">Mesleğiniz burada yok mu? Genel kart her işe uyar.</li>
    </ul>
  );
}

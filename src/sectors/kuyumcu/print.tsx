import type { ColorOf, PrintSide } from "../types";
import { corner, STONE } from "../print/ornament";

/** İşletme sahibinin kuyumcu tasarımı: altın çerçeve, dört köşede süs, ön yüzde pırlanta. */
export function Art({ side, color }: { side: PrintSide; color: ColorOf }) {
  const metal = color("metal");
  return (
    <>
      {/* Çerçeve kesim çizgisinden 3 mm içeridedir: kesim biraz kaysa da eşit görünür. */}
      <rect x="60" y="60" width="796" height="480" rx="17" fill="none" stroke={metal} strokeWidth="3.6" />
      {["", "matrix(-1 0 0 1 916 0)", "matrix(1 0 0 -1 0 600)", "matrix(-1 0 0 -1 916 600)"].map((transform) => (
        <g key={transform} transform={transform || undefined}><g transform="translate(66 66)">{corner(metal)}</g></g>
      ))}
      {side === "front" && <path fill="none" stroke={metal} strokeWidth="5" strokeLinejoin="round" transform="translate(399 132) scale(0.87)" d={STONE} />}
    </>
  );
}

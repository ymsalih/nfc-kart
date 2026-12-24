import QRCode from "qrcode";

const QUIET_ZONE = 4;

/**
 * Siyah kareler ve sessiz alan dahil kenar uzunluğu: hata düzeltme M, dört modül sessiz alan (SPEC, bölüm 6.6).
 * Kareler çizgi değil dolgu olarak çizilir, bazı matbaa programları ince çizgileri kaydırıyor.
 */
export function qrShape(text: string): { size: number; path: string } {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: "M" });
  const size = modules.size + QUIET_ZONE * 2;
  let path = "";
  for (let y = 0; y < modules.size; y++) {
    for (let x = 0; x < modules.size; x++) {
      const start = x;
      while (x < modules.size && modules.get(y, x)) x++;
      if (x > start) path += `M${start + QUIET_ZONE} ${y + QUIET_ZONE}h${x - start}v1h-${x - start}z`;
    }
  }
  return { size, path };
}

/** Matbaa için siyah-beyaz vektör QR. */
export function qrSvg(text: string): string {
  const { size, path } = qrShape(text);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="30mm" height="30mm" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${size}v${size}H0z"/><path fill="#000" d="${path}"/></svg>\n`;
}

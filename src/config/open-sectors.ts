/**
 * Dış onay bekleyen sektörler (avukat için baro görüşü) bu bayrakla açılır. Değişince site
 * yeniden derlenir. Sektör adları virgülle ayrılır: OPEN_SECTORS=avukat
 */
export const getOpenSectors = (): string[] =>
  (process.env.OPEN_SECTORS ?? "").split(",").map((id) => id.trim()).filter(Boolean);

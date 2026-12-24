/** Kaydedilen karenin kenarı. */
export const PHOTO_SIZE = 512;

export interface Crop {
  /** Uzun kenarda nerenin kalacağı: 0 baş, 1 son. */
  position: number;
  /** true: kırpılmaz, bütünü yuvarlağın içine sığar. Logo içindir. */
  isWhole: boolean;
}

/** Resmin PHOTO_SIZE karesine nasıl çizileceği. */
export function placeImage(width: number, height: number, { position, isWhole }: Crop) {
  if (isWhole) {
    // Dikdörtgenin köşegeni yuvarlağın çapına sığar, kenarda az boşluk kalır.
    const scale = (PHOTO_SIZE * 0.92) / Math.hypot(width, height);
    return { x: (PHOTO_SIZE - width * scale) / 2, y: (PHOTO_SIZE - height * scale) / 2, width: width * scale, height: height * scale };
  }
  const scale = PHOTO_SIZE / Math.min(width, height);
  return { x: (PHOTO_SIZE - width * scale) * position, y: (PHOTO_SIZE - height * scale) * position, width: width * scale, height: height * scale };
}

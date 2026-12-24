import { expect, it } from "vitest";
import { PHOTO_SIZE, placeImage } from "./crop";

it("kırpılan fotoğraf kareyi hep doldurur, kaydırınca uzun kenarı gezer", () => {
  for (const position of [0, 0.3, 1]) {
    for (const [width, height] of [[3000, 4000], [4000, 3000], [200, 200]] as const) {
      const box = placeImage(width, height, { position, isWhole: false });
      expect(Math.max(box.x, box.y)).toBeLessThanOrEqual(0);
      expect(Math.min(box.x + box.width, box.y + box.height)).toBeGreaterThanOrEqual(PHOTO_SIZE - 0.001);
      expect(box.width / box.height).toBeCloseTo(width / height);
    }
  }
});

it("logonun köşeleri yuvarlağın dışında kalmaz", () => {
  const { x, y } = placeImage(1200, 300, { position: 0, isWhole: true });
  expect(Math.hypot(PHOTO_SIZE / 2 - x, PHOTO_SIZE / 2 - y)).toBeLessThanOrEqual(PHOTO_SIZE / 2);
});

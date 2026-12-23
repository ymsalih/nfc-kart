import { expect, it } from "vitest";
import { periodStarts } from "./period";

it.each([
  // Çarşamba
  ["2026-12-23T12:00:00Z", "2026-12-20T21:00:00.000Z", "2026-11-30T21:00:00.000Z"],
  // Pazar gecesi 23.59, hafta henüz bitmedi
  ["2026-12-27T20:59:00Z", "2026-12-20T21:00:00.000Z", "2026-11-30T21:00:00.000Z"],
  // Bir dakika sonra pazartesi, UTC'de hâlâ pazar
  ["2026-12-27T21:00:00Z", "2026-12-27T21:00:00.000Z", "2026-11-30T21:00:00.000Z"],
  // Ay değişir, hafta önceki aydan sürer
  ["2027-01-01T09:00:00Z", "2026-12-27T21:00:00.000Z", "2026-12-31T21:00:00.000Z"],
])("%s: hafta %s, ay %s", (now, week, month) => {
  const starts = periodStarts(new Date(now));
  expect(starts.week.toISOString()).toBe(week);
  expect(starts.month.toISOString()).toBe(month);
});

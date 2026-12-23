import { expect, it } from "vitest";
import { formatDuration } from "./format";

it("süre Türkçe yazılır", () => {
  expect([30, 60, 95].map(formatDuration)).toEqual(["30 dk", "1 sa", "1 sa 35 dk"]);
});

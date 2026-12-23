import { expect, it } from "vitest";
import { lessonsByDay } from "./by-day";

it("dersler günlere dağılır, saate göre dizilir", () => {
  const week = lessonsByDay({
    classes: [
      { name: "Boks", days: ["mon", "wed"], start: "19:00", end: "20:00", trainer: "Mert" },
      { name: "Yoga", days: ["wed"], start: "08:30", end: null, trainer: "" },
    ],
  });
  expect(week.mon).toEqual([{ name: "Boks", time: "19:00 – 20:00", trainer: "Mert" }]);
  expect(week.wed.map((lesson) => [lesson.time, lesson.name])).toEqual([["08:30", "Yoga"], ["19:00 – 20:00", "Boks"]]);
  expect(week.sun).toEqual([]);
});

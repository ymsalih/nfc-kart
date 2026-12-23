import type { BlockViewProps } from "../types";
import { BlockSection } from "../ui";
import { lessonsByDay } from "./by-day";
import type { ClassScheduleData } from "./schema";
import { WeekBoard } from "./WeekBoard";

export function ClassScheduleView({ data }: BlockViewProps<ClassScheduleData>) {
  return (
    <BlockSection title="Ders programı">
      <WeekBoard week={lessonsByDay(data)} />
    </BlockSection>
  );
}

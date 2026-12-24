import type { ServicesData } from "@/blocks/services/schema";
import { ServicesView } from "@/blocks/services/View";
import type { BlockViewProps } from "@/blocks/types";

/** Öğretmenin hizmeti derstir, bölümün başlığı da öyle yazılır. */
export const LessonsView = (props: BlockViewProps<ServicesData>) => <ServicesView {...props} title="Dersler" />;

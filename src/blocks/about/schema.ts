import { z } from "zod";

export const aboutSchema = z.object({ text: z.string().trim().max(600) });
export type AboutData = z.infer<typeof aboutSchema>;

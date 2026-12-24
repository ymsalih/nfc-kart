import { z } from "zod";

/** Bilerek boş: PDF blok verisinde değil, cv_files tablosundadır. */
export const cvSchema = z.object({});
export type CvData = z.infer<typeof cvSchema>;

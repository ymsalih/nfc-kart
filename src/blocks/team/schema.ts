import { z } from "zod";

export const teamSchema = z.object({
  members: z.array(z.object({
    name: z.string().trim().min(1, "Adını yazın.").max(80),
    role: z.string().trim().max(60),
  })).max(20),
});
export type TeamData = z.infer<typeof teamSchema>;

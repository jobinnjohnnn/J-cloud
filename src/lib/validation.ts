import { z } from "zod";
export const databaseSchema = z.object({
  name: z.string().trim().min(2).max(40).regex(/^[a-zA-Z][a-zA-Z0-9_-]*$/, "Use letters, numbers, underscores or hyphens; start with a letter."),
  region: z.string().min(3), description: z.string().trim().max(300).default("")
});
export const projectSchema = z.object({ name:z.string().trim().min(2).max(60), description:z.string().trim().max(300).default("") });

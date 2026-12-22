import { z } from "zod";

export const cuidSchema = z.string().cuid();

export const paginationSchema = z.object({
  cursor: z.string().cuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const emailSchema = z.string().trim().toLowerCase().email();

export const localeSchema = z.enum(["en", "bn"]);

export type Pagination = z.infer<typeof paginationSchema>;

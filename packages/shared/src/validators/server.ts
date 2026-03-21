import { z } from 'zod';

export const createServerSchema = z.object({
  name: z
    .string()
    .min(1, 'Server name is required')
    .max(100, 'Server name must be at most 100 characters'),
  icon: z.string().url().optional(),
});

export const updateServerSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  icon: z.string().url().optional(),
});

export type CreateServerInput = z.infer<typeof createServerSchema>;
export type UpdateServerInput = z.infer<typeof updateServerSchema>;

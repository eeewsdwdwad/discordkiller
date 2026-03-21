import { z } from 'zod';

export const createThreadSchema = z.object({
  name: z
    .string()
    .min(1, 'Thread name must be at least 1 character')
    .max(100, 'Thread name must be at most 100 characters')
    .optional(),
});

export const updateThreadSchema = z.object({
  name: z
    .string()
    .min(1, 'Thread name must be at least 1 character')
    .max(100, 'Thread name must be at most 100 characters')
    .optional(),
  archived: z.boolean().optional(),
});

export const createThreadMessageSchema = z.object({
  content: z
    .string()
    .min(1, 'Message cannot be empty')
    .max(2000, 'Message must be at most 2000 characters'),
});

export type CreateThreadInput = z.infer<typeof createThreadSchema>;
export type UpdateThreadInput = z.infer<typeof updateThreadSchema>;
export type CreateThreadMessageInput = z.infer<typeof createThreadMessageSchema>;

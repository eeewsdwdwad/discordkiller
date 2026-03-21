import { z } from 'zod';

export const createMessageSchema = z.object({
  channelId: z.string().uuid('Invalid channel ID'),
  content: z
    .string()
    .min(1, 'Message cannot be empty')
    .max(2000, 'Message must be at most 2000 characters'),
});

export const updateMessageSchema = z.object({
  content: z.string().min(1).max(2000),
});

export type CreateMessageInput = z.infer<typeof createMessageSchema>;
export type UpdateMessageInput = z.infer<typeof updateMessageSchema>;

import { z } from 'zod';

export const createMessageSchema = z.object({
  channelId: z.string().uuid('Invalid channel ID'),
  content: z
    .string()
    .min(1, 'Message cannot be empty')
    .max(2000, 'Message must be at most 2000 characters'),
  encrypted: z.boolean().optional(),
  senderKeyId: z.string().optional(),
});

export const updateMessageSchema = z.object({
  content: z.string().min(1).max(2000),
});

export const forwardMessageSchema = z.object({
  targetChannelId: z.string().uuid('Invalid target channel ID'),
  comment: z.string().max(500, 'Comment must be at most 500 characters').optional(),
});

export type CreateMessageInput = z.infer<typeof createMessageSchema>;
export type UpdateMessageInput = z.infer<typeof updateMessageSchema>;
export type ForwardMessageInput = z.infer<typeof forwardMessageSchema>;

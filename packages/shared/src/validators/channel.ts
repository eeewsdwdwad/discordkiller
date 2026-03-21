import { z } from 'zod';
import { ChannelType } from '../types/channel';

export const createChannelSchema = z.object({
  name: z
    .string()
    .min(1, 'Channel name is required')
    .max(100, 'Channel name must be at most 100 characters')
    .regex(/^[a-z0-9-]+$/, 'Channel name can only contain lowercase letters, numbers, and hyphens'),
  type: z.nativeEnum(ChannelType),
  categoryId: z.string().uuid().optional().nullable(),
});

export const updateChannelSchema = z.object({
  name: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/).optional(),
  position: z.number().int().min(0).optional(),
  categoryId: z.string().uuid().optional().nullable(),
  e2eEnabled: z.boolean().optional(),
});

export type CreateChannelInput = z.infer<typeof createChannelSchema>;
export type UpdateChannelInput = z.infer<typeof updateChannelSchema>;

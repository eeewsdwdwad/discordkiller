import { z } from 'zod';

export const notificationSettingsSchema = z.object({
  serverId: z.string().uuid().optional(),
  channelId: z.string().uuid().optional(),
  level: z.enum(['ALL', 'MENTIONS', 'NONE']).optional(),
  keywords: z.array(z.string()).optional(),
  muteUntil: z.string().datetime().optional(),
  soundEnabled: z.boolean().optional(),
  desktopEnabled: z.boolean().optional(),
});

export type NotificationSettingsInput = z.infer<typeof notificationSettingsSchema>;

import { z } from 'zod';

export const createCheckoutSessionSchema = z.object({
  tier: z.enum(['PRO', 'PRO_PLUS']),
});

export const boostServerSchema = z.object({
  serverId: z.string().uuid(),
});

export type CreateCheckoutSessionInput = z.infer<typeof createCheckoutSessionSchema>;
export type BoostServerInput = z.infer<typeof boostServerSchema>;

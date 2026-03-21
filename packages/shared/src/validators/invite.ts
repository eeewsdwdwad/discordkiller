import { z } from 'zod';

export const joinServerSchema = z.object({
  inviteCode: z
    .string()
    .min(1, 'Invite code is required')
    .length(8, 'Invalid invite code'),
});

export const createInviteSchema = z.object({
  expiresAt: z.string().datetime().optional().nullable(),
  maxUses: z.number().int().positive().optional().nullable(),
});

export const updateMemberRoleSchema = z.object({
  role: z.enum(['ADMIN', 'MEMBER'], {
    errorMap: () => ({ message: 'Role must be ADMIN or MEMBER' }),
  }),
});

export type JoinServerInput = z.infer<typeof joinServerSchema>;
export type CreateInviteInput = z.infer<typeof createInviteSchema>;
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleSchema>;

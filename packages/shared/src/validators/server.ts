import { z } from 'zod';

const URL_REGEX = /^https?:\/\/.+\..+/;

export const createServerSchema = z.object({
  name: z
    .string()
    .min(1, 'Server name is required')
    .max(100, 'Server name must be at most 100 characters')
    .trim(),
  icon: z
    .string()
    .regex(URL_REGEX, 'Icon must be a valid URL')
    .optional()
    .nullable(),
});

export const updateServerSchema = z.object({
  name: z
    .string()
    .min(1, 'Server name is required')
    .max(100, 'Server name must be at most 100 characters')
    .trim()
    .optional(),
  icon: z
    .string()
    .regex(URL_REGEX, 'Icon must be a valid URL')
    .optional()
    .nullable(),
});

export type CreateServerInput = z.infer<typeof createServerSchema>;
export type UpdateServerInput = z.infer<typeof updateServerSchema>;

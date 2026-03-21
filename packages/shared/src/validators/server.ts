import { z } from 'zod';

const URL_REGEX = /^https?:\/\/.+\..+/;
const VANITY_URL_REGEX = /^[a-zA-Z0-9-]+$/;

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
  vanityUrl: z
    .string()
    .min(3, 'Vanity URL must be at least 3 characters')
    .max(32, 'Vanity URL must be at most 32 characters')
    .regex(VANITY_URL_REGEX, 'Vanity URL can only contain letters, numbers, and hyphens')
    .toLowerCase()
    .optional()
    .nullable(),
});

export const checkVanityUrlSchema = z.object({
  vanityUrl: z
    .string()
    .min(3, 'Vanity URL must be at least 3 characters')
    .max(32, 'Vanity URL must be at most 32 characters')
    .regex(VANITY_URL_REGEX, 'Vanity URL can only contain letters, numbers, and hyphens')
    .toLowerCase(),
});

export type CreateServerInput = z.infer<typeof createServerSchema>;
export type UpdateServerInput = z.infer<typeof updateServerSchema>;
export type CheckVanityUrlInput = z.infer<typeof checkVanityUrlSchema>;

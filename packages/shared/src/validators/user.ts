import { z } from 'zod';
import { UserStatus } from '../types/user';

const URL_REGEX = /^https?:\/\/.+\..+/;

export const updateUserProfileSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(32, 'Username must be at most 32 characters')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscores, and hyphens')
    .optional(),
  bio: z
    .string()
    .max(500, 'Bio must be at most 500 characters')
    .optional()
    .nullable(),
  avatar: z
    .string()
    .regex(URL_REGEX, 'Avatar must be a valid URL')
    .optional()
    .nullable(),
  status: z.nativeEnum(UserStatus).optional(),
  customStatus: z
    .string()
    .max(128, 'Custom status must be at most 128 characters')
    .optional()
    .nullable(),
});

export type UpdateUserProfileInput = z.infer<typeof updateUserProfileSchema>;

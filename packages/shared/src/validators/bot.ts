import { z } from 'zod';

export const commandOptionSchema = z.object({
  name: z.string().min(1).max(32),
  description: z.string().min(1).max(100),
  type: z.number().int().min(1).max(7),
  required: z.boolean().optional(),
  choices: z.array(z.object({
    name: z.string(),
    value: z.union([z.string(), z.number()]),
  })).optional(),
  minValue: z.number().optional(),
  maxValue: z.number().optional(),
  minLength: z.number().optional(),
  maxLength: z.number().optional(),
});

export const registerCommandSchema = z.object({
  name: z.string().min(1).max(32).regex(/^[\w-]+$/),
  description: z.string().min(1).max(100),
  options: z.array(commandOptionSchema).optional(),
});

export const executeCommandSchema = z.object({
  commandId: z.string().uuid(),
  channelId: z.string().uuid(),
  options: z.record(z.any()).optional(),
});

export type RegisterCommandInput = z.infer<typeof registerCommandSchema>;
export type ExecuteCommandInput = z.infer<typeof executeCommandSchema>;

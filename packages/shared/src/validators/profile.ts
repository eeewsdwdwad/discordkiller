import { z } from 'zod';

export const profileStatusEnum = z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']);
export const canvasNoiseModeEnum = z.enum(['OFF', 'LOW', 'MEDIUM', 'HIGH']);

export const createProfileGroupSchema = z.object({
  name: z.string().min(1).max(100),
  color: z.string().regex(/^#[0-9A-F]{6}$/i).default('#3B82F6'),
});

export const updateProfileGroupSchema = createProfileGroupSchema.partial();

export const fingerprintSchema = z.object({
  userAgent: z.string(),
  platform: z.string(),
  language: z.string(),
  languages: z.array(z.string()),
  hardwareConcurrency: z.number().int().min(1).max(32),
  deviceMemory: z.number().int().min(1).max(32),
  maxTouchPoints: z.number().int().min(0).max(10),
  vendor: z.string().default('Google Inc.'),
  screenWidth: z.number().int().min(800).max(7680),
  screenHeight: z.number().int().min(600).max(4320),
  availWidth: z.number().int().min(800).max(7680),
  availHeight: z.number().int().min(600).max(4320),
  colorDepth: z.number().int().min(24).max(32),
  pixelDepth: z.number().int().min(24).max(32),
  pixelRatio: z.number().min(1).max(3),
  webglVendor: z.string(),
  webglRenderer: z.string(),
  webglUnmasked: z.boolean().default(true),
  canvasNoise: canvasNoiseModeEnum.default('MEDIUM'),
  audioNoise: z.boolean().default(true),
  fonts: z.array(z.string()),
  timezone: z.string(),
  timezoneOffset: z.number().int().min(-720).max(840),
  geolocationLat: z.number().min(-90).max(90).optional(),
  geolocationLon: z.number().min(-180).max(180).optional(),
  geolocationAccuracy: z.number().min(1).max(1000).optional(),
  mediaDevices: z.any().default({}),
  webrtcEnabled: z.boolean().default(true),
  webrtcPublicIp: z.string().optional(),
  webrtcLocalIps: z.array(z.string()).default([]),
  batteryEnabled: z.boolean().default(true),
  batteryLevel: z.number().min(0).max(1).optional(),
  batteryCharging: z.boolean().default(true),
  connectionType: z.string().default('4g'),
  connectionDownlink: z.number().min(0).max(100).default(10),
  connectionRtt: z.number().int().min(0).max(1000).default(50),
  plugins: z.any().default([]),
  doNotTrack: z.string().optional(),
  clientRectsNoise: z.boolean().default(true),
});

export const createProfileSchema = z.object({
  name: z.string().min(1).max(200),
  notes: z.string().max(5000).optional(),
  status: profileStatusEnum.default('ACTIVE'),
  groupId: z.string().uuid().optional(),
  platformPreset: z.string().optional(),
  proxyId: z.string().uuid().optional(),
  startupUrls: z.array(z.string().url()).default([]),
  fingerprint: fingerprintSchema.optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  notes: z.string().max(5000).optional(),
  status: profileStatusEnum.optional(),
  groupId: z.string().uuid().nullable().optional(),
  platformPreset: z.string().optional(),
  proxyId: z.string().uuid().nullable().optional(),
  startupUrls: z.array(z.string().url()).optional(),
});

export const updateFingerprintSchema = fingerprintSchema.partial();

export const bulkCreateProfilesSchema = z.object({
  count: z.number().int().min(1).max(100),
  namePrefix: z.string().min(1).max(100),
  groupId: z.string().uuid().optional(),
  platformPreset: z.string().optional(),
  randomizeFingerprints: z.boolean().default(true),
});

export const bulkDeleteProfilesSchema = z.object({
  profileIds: z.array(z.string().uuid()).min(1).max(100),
});

export const profileQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
  status: profileStatusEnum.optional(),
  groupId: z.string().uuid().optional(),
  sortBy: z.enum(['name', 'createdAt', 'lastUsed', 'useCount']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

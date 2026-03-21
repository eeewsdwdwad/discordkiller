export enum ProfileStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  ARCHIVED = 'ARCHIVED',
}

export enum CanvasNoiseMode {
  OFF = 'OFF',
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

export interface ProfileGroup {
  id: string;
  name: string;
  color: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Profile {
  id: string;
  name: string;
  notes?: string;
  status: ProfileStatus;
  groupId?: string;
  userId: string;
  platformPreset?: string;
  proxyId?: string;
  startupUrls: string[];
  lastUsed?: Date;
  useCount: number;
  createdAt: Date;
  updatedAt: Date;
  group?: ProfileGroup;
  fingerprint?: Fingerprint;
  tags?: ProfileTag[];
}

export interface Fingerprint {
  id: string;
  profileId: string;
  userAgent: string;
  platform: string;
  language: string;
  languages: string[];
  hardwareConcurrency: number;
  deviceMemory: number;
  maxTouchPoints: number;
  vendor: string;
  screenWidth: number;
  screenHeight: number;
  availWidth: number;
  availHeight: number;
  colorDepth: number;
  pixelDepth: number;
  pixelRatio: number;
  webglVendor: string;
  webglRenderer: string;
  webglUnmasked: boolean;
  canvasNoise: CanvasNoiseMode;
  audioNoise: boolean;
  fonts: string[];
  timezone: string;
  timezoneOffset: number;
  geolocationLat?: number;
  geolocationLon?: number;
  geolocationAccuracy?: number;
  mediaDevices: any;
  webrtcEnabled: boolean;
  webrtcPublicIp?: string;
  webrtcLocalIps: string[];
  batteryEnabled: boolean;
  batteryLevel?: number;
  batteryCharging: boolean;
  connectionType: string;
  connectionDownlink: number;
  connectionRtt: number;
  plugins: any;
  doNotTrack?: string;
  clientRectsNoise: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProfileTag {
  id: string;
  profileId: string;
  name: string;
  color: string;
  createdAt: Date;
}

export interface Cookie {
  id: string;
  profileId: string;
  name: string;
  value: string;
  domain: string;
  path: string;
  expires?: Date;
  httpOnly: boolean;
  secure: boolean;
  sameSite?: string;
  createdAt: Date;
}

export interface Extension {
  id: string;
  profileId: string;
  name: string;
  path: string;
  enabled: boolean;
  createdAt: Date;
}

export interface PlatformPreset {
  id: string;
  name: string;
  platform: string;
  region?: string;
  fingerprint: Partial<Fingerprint>;
  startupUrls: string[];
  timezone: string;
  language: string;
}

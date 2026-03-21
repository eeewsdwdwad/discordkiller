import { Fingerprint, CanvasNoiseMode } from '@nexus/shared';

const USER_AGENTS = {
  windows: [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0',
  ],
  mac: [
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:121.0) Gecko/20100101 Firefox/121.0',
  ],
  linux: [
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:121.0) Gecko/20100101 Firefox/121.0',
  ],
};

const WEBGL_VENDORS = ['Google Inc.', 'Intel Inc.', 'NVIDIA Corporation', 'AMD'];
const WEBGL_RENDERERS = {
  'Google Inc.': ['ANGLE (Intel, Intel(R) UHD Graphics 630 Direct3D11 vs_5_0 ps_5_0)', 'ANGLE (NVIDIA, NVIDIA GeForce GTX 1660 Ti Direct3D11 vs_5_0 ps_5_0)'],
  'Intel Inc.': ['Intel(R) UHD Graphics 630', 'Intel(R) Iris(R) Xe Graphics'],
  'NVIDIA Corporation': ['NVIDIA GeForce GTX 1660 Ti/PCIe/SSE2', 'NVIDIA GeForce RTX 3060/PCIe/SSE2'],
  'AMD': ['AMD Radeon RX 580 Series', 'AMD Radeon RX 6700 XT'],
};

const COMMON_FONTS = [
  'Arial', 'Arial Black', 'Calibri', 'Cambria', 'Cambria Math', 'Comic Sans MS',
  'Consolas', 'Courier', 'Courier New', 'Georgia', 'Helvetica', 'Impact',
  'Lucida Console', 'Lucida Sans Unicode', 'Microsoft Sans Serif', 'Palatino Linotype',
  'Segoe UI', 'Tahoma', 'Times New Roman', 'Trebuchet MS', 'Verdana',
];

const SCREEN_RESOLUTIONS = [
  { width: 1920, height: 1080 },
  { width: 1366, height: 768 },
  { width: 1536, height: 864 },
  { width: 1440, height: 900 },
  { width: 2560, height: 1440 },
  { width: 1600, height: 900 },
  { width: 1280, height: 720 },
  { width: 1280, height: 1024 },
];

const TIMEZONES = [
  'America/New_York', 'America/Chicago', 'America/Los_Angeles', 'America/Denver',
  'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Rome',
  'Asia/Tokyo', 'Asia/Shanghai', 'Asia/Dubai', 'Australia/Sydney',
];

function randomChoice<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number, decimals: number = 2): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

export function generateFingerprint(options?: {
  platform?: string;
  language?: string;
  timezone?: string;
  preset?: Partial<Fingerprint>;
}): Omit<Fingerprint, 'id' | 'profileId' | 'createdAt' | 'updatedAt'> {
  const platform = options?.platform || randomChoice(['Win32', 'MacIntel', 'Linux x86_64']);
  const userAgent = platform === 'Win32'
    ? randomChoice(USER_AGENTS.windows)
    : platform === 'MacIntel'
    ? randomChoice(USER_AGENTS.mac)
    : randomChoice(USER_AGENTS.linux);

  const language = options?.language || 'en-US';
  const languages = [language, language.split('-')[0], 'en'];

  const resolution = randomChoice(SCREEN_RESOLUTIONS);
  const taskbarHeight = randomInt(40, 80);

  const webglVendor = randomChoice(WEBGL_VENDORS);
  const webglRenderer = randomChoice(WEBGL_RENDERERS[webglVendor as keyof typeof WEBGL_RENDERERS]);

  const timezone = options?.timezone || randomChoice(TIMEZONES);
  const timezoneOffset = getTimezoneOffset(timezone);

  // Select random subset of fonts
  const fontCount = randomInt(15, COMMON_FONTS.length);
  const fonts = COMMON_FONTS.slice(0, fontCount);

  const fingerprint: Omit<Fingerprint, 'id' | 'profileId' | 'createdAt' | 'updatedAt'> = {
    // Navigator
    userAgent,
    platform,
    language,
    languages,
    hardwareConcurrency: randomChoice([2, 4, 6, 8, 12, 16]),
    deviceMemory: randomChoice([4, 8, 16, 32]),
    maxTouchPoints: platform === 'Win32' ? randomChoice([0, 10]) : 0,
    vendor: 'Google Inc.',

    // Screen
    screenWidth: resolution.width,
    screenHeight: resolution.height,
    availWidth: resolution.width,
    availHeight: resolution.height - taskbarHeight,
    colorDepth: 24,
    pixelDepth: 24,
    pixelRatio: platform === 'MacIntel' ? 2 : 1,

    // WebGL
    webglVendor,
    webglRenderer,
    webglUnmasked: true,

    // Canvas
    canvasNoise: 'MEDIUM' as CanvasNoiseMode,

    // Audio
    audioNoise: true,

    // Fonts
    fonts,

    // Timezone & Geolocation
    timezone,
    timezoneOffset,
    geolocationLat: undefined,
    geolocationLon: undefined,
    geolocationAccuracy: 100,

    // Media devices
    mediaDevices: {
      audioinput: randomInt(0, 2),
      videoinput: randomInt(0, 2),
      audiooutput: randomInt(1, 3),
    },

    // WebRTC
    webrtcEnabled: true,
    webrtcPublicIp: undefined,
    webrtcLocalIps: [],

    // Battery
    batteryEnabled: true,
    batteryLevel: randomFloat(0.5, 1.0),
    batteryCharging: Math.random() > 0.5,

    // Connection
    connectionType: randomChoice(['4g', 'wifi', 'ethernet']),
    connectionDownlink: randomFloat(5, 50, 1),
    connectionRtt: randomInt(20, 100),

    // Plugins
    plugins: [],

    // Do Not Track
    doNotTrack: randomChoice(['1', undefined, undefined]),

    // Client rects
    clientRectsNoise: true,
  };

  // Apply preset overrides
  if (options?.preset) {
    Object.assign(fingerprint, options.preset);
  }

  return fingerprint;
}

function getTimezoneOffset(timezone: string): number {
  const offsets: Record<string, number> = {
    'America/New_York': 300,
    'America/Chicago': 360,
    'America/Los_Angeles': 480,
    'America/Denver': 420,
    'Europe/London': 0,
    'Europe/Paris': -60,
    'Europe/Berlin': -60,
    'Europe/Rome': -60,
    'Asia/Tokyo': -540,
    'Asia/Shanghai': -480,
    'Asia/Dubai': -240,
    'Australia/Sydney': -600,
  };
  return offsets[timezone] || 0;
}

export function validateFingerprintConsistency(fingerprint: Partial<Fingerprint>): string[] {
  const errors: string[] = [];

  // Check screen dimensions consistency
  if (fingerprint.availWidth && fingerprint.screenWidth && fingerprint.availWidth > fingerprint.screenWidth) {
    errors.push('availWidth cannot be greater than screenWidth');
  }
  if (fingerprint.availHeight && fingerprint.screenHeight && fingerprint.availHeight > fingerprint.screenHeight) {
    errors.push('availHeight cannot be greater than screenHeight');
  }

  // Check platform and userAgent consistency
  if (fingerprint.platform === 'Win32' && fingerprint.userAgent && !fingerprint.userAgent.includes('Windows')) {
    errors.push('Platform Win32 should have Windows in userAgent');
  }
  if (fingerprint.platform === 'MacIntel' && fingerprint.userAgent && !fingerprint.userAgent.includes('Mac')) {
    errors.push('Platform MacIntel should have Mac in userAgent');
  }

  // Check language consistency
  if (fingerprint.language && fingerprint.languages && !fingerprint.languages.includes(fingerprint.language)) {
    errors.push('Primary language should be in languages array');
  }

  return errors;
}

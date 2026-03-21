export const API_ROUTES = {
  AUTH: {
    REGISTER: '/api/auth/register',
    LOGIN: '/api/auth/login',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
    ME: '/api/auth/me',
  },
  SERVERS: {
    LIST: '/api/servers',
    CREATE: '/api/servers',
    GET: (id: string) => `/api/servers/${id}`,
    UPDATE: (id: string) => `/api/servers/${id}`,
    DELETE: (id: string) => `/api/servers/${id}`,
    MEMBERS: (id: string) => `/api/servers/${id}/members`,
    INVITES: (id: string) => `/api/servers/${id}/invites`,
  },
  CHANNELS: {
    LIST: (serverId: string) => `/api/servers/${serverId}/channels`,
    CREATE: (serverId: string) => `/api/servers/${serverId}/channels`,
    GET: (id: string) => `/api/channels/${id}`,
    UPDATE: (id: string) => `/api/channels/${id}`,
    DELETE: (id: string) => `/api/channels/${id}`,
  },
  MESSAGES: {
    LIST: (channelId: string) => `/api/channels/${channelId}/messages`,
    CREATE: (channelId: string) => `/api/channels/${channelId}/messages`,
    UPDATE: (id: string) => `/api/messages/${id}`,
    DELETE: (id: string) => `/api/messages/${id}`,
  },
} as const;

export const SOCKET_EVENTS = {
  MESSAGE_NEW: 'message:new',
  MESSAGE_UPDATE: 'message:update',
  MESSAGE_DELETE: 'message:delete',
  USER_TYPING: 'user:typing',
  VOICE_JOIN: 'voice:join',
  VOICE_LEAVE: 'voice:leave',
  SERVER_UPDATE: 'server:update',
  CHANNEL_UPDATE: 'channel:update',
} as const;

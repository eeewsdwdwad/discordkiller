export enum UserStatus {
  ONLINE = 'online',
  IDLE = 'idle',
  DND = 'dnd',
  OFFLINE = 'offline',
}

export interface User {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  bio?: string;
  status: UserStatus;
  customStatus?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile {
  id: string;
  username: string;
  avatar?: string;
  bio?: string;
  status: UserStatus;
  customStatus?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

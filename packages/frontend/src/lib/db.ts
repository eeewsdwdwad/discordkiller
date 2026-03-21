import Dexie, { Table } from 'dexie';

// Database interfaces
export interface CachedMessage {
  id: string;
  content: string;
  channelId: string;
  userId: string;
  editedAt?: Date;
  createdAt: Date;
  embeds?: any[];
  encrypted?: boolean;
  senderKeyId?: string;
  user: {
    id: string;
    username: string;
    avatar?: string;
    status: string;
  };
  reactions?: any[];
}

export interface CachedServer {
  id: string;
  name: string;
  icon?: string;
  ownerId: string;
  channels: any[];
  members: any[];
  owner: {
    id: string;
    username: string;
    avatar?: string;
  };
  createdAt: Date;
  updatedAt: Date;
  cachedAt: Date;
}

export interface CachedChannel {
  id: string;
  serverId: string;
  name: string;
  type: 'TEXT' | 'VOICE';
  position: number;
  categoryId?: string;
  createdAt: Date;
  updatedAt: Date;
  cachedAt: Date;
}

export interface CachedUser {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  bio?: string;
  status: string;
  customStatus?: string;
  createdAt: Date;
  updatedAt: Date;
  cachedAt: Date;
}

export interface QueuedMessage {
  id: string;
  channelId: string;
  content: string;
  encrypted?: boolean;
  senderKeyId?: string;
  createdAt: Date;
  retries: number;
  status: 'pending' | 'sending' | 'failed';
}

export interface AppSettings {
  key: string;
  value: any;
  updatedAt: Date;
}

// Dexie database class
class NexusDatabase extends Dexie {
  messages!: Table<CachedMessage, string>;
  servers!: Table<CachedServer, string>;
  channels!: Table<CachedChannel, string>;
  users!: Table<CachedUser, string>;
  messageQueue!: Table<QueuedMessage, string>;
  settings!: Table<AppSettings, string>;

  constructor() {
    super('NexusDB');

    this.version(1).stores({
      messages: 'id, channelId, createdAt, userId',
      servers: 'id, cachedAt',
      channels: 'id, serverId, cachedAt',
      users: 'id, cachedAt',
      messageQueue: 'id, channelId, status, createdAt',
      settings: 'key',
    });
  }
}

export const db = new NexusDatabase();

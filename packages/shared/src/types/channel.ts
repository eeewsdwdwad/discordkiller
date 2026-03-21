export enum ChannelType {
  TEXT = 'TEXT',
  VOICE = 'VOICE',
}

export interface Channel {
  id: string;
  serverId: string;
  name: string;
  type: ChannelType;
  position: number;
  categoryId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  id: string;
  channelId: string;
  userId: string;
  content: string;
  editedAt?: Date;
  createdAt: Date;
}

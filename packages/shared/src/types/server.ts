export enum ServerRole {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER',
}

export interface Server {
  id: string;
  name: string;
  icon?: string;
  banner?: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ServerMember {
  id: string;
  serverId: string;
  userId: string;
  role: ServerRole;
  joinedAt: Date;
}

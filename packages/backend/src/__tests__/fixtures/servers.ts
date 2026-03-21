import { mockUser, mockUser2 } from './users.js';

export const mockServer = {
  id: 'server-123',
  name: 'Test Server',
  icon: null,
  ownerId: mockUser.id,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

export const mockChannel = {
  id: 'channel-123',
  name: 'general',
  type: 'TEXT' as const,
  serverId: mockServer.id,
  categoryId: null,
  position: 0,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

export const mockChannel2 = {
  id: 'channel-456',
  name: 'random',
  type: 'TEXT' as const,
  serverId: mockServer.id,
  categoryId: null,
  position: 1,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

export const mockServerMember = {
  id: 'member-123',
  userId: mockUser.id,
  serverId: mockServer.id,
  role: 'OWNER' as const,
  joinedAt: new Date('2024-01-01'),
  user: {
    id: mockUser.id,
    username: mockUser.username,
    avatar: mockUser.avatar,
    status: mockUser.status,
  },
};

export const mockServerMember2 = {
  id: 'member-456',
  userId: mockUser2.id,
  serverId: mockServer.id,
  role: 'MEMBER' as const,
  joinedAt: new Date('2024-01-02'),
  user: {
    id: mockUser2.id,
    username: mockUser2.username,
    avatar: mockUser2.avatar,
    status: mockUser2.status,
  },
};

export const mockServerWithDetails = {
  ...mockServer,
  channels: [mockChannel],
  members: [mockServerMember],
  owner: {
    id: mockUser.id,
    username: mockUser.username,
    avatar: mockUser.avatar,
  },
};

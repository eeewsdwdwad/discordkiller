import { mockUser, mockUser2 } from './users.js';
import { mockChannel } from './servers.js';

export const mockMessage = {
  id: 'message-123',
  content: 'Hello, world!',
  channelId: mockChannel.id,
  userId: mockUser.id,
  editedAt: null,
  createdAt: new Date('2024-01-01T10:00:00Z'),
  updatedAt: new Date('2024-01-01T10:00:00Z'),
};

export const mockMessageWithUser = {
  ...mockMessage,
  user: {
    id: mockUser.id,
    username: mockUser.username,
    avatar: mockUser.avatar,
    status: mockUser.status,
  },
};

export const mockMessage2 = {
  id: 'message-456',
  content: 'Second message',
  channelId: mockChannel.id,
  userId: mockUser2.id,
  editedAt: null,
  createdAt: new Date('2024-01-01T10:01:00Z'),
  updatedAt: new Date('2024-01-01T10:01:00Z'),
};

export const mockMessage2WithUser = {
  ...mockMessage2,
  user: {
    id: mockUser2.id,
    username: mockUser2.username,
    avatar: mockUser2.avatar,
    status: mockUser2.status,
  },
};

export const mockUser = {
  id: 'user-123',
  email: 'test@example.com',
  username: 'testuser',
  passwordHash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqKjPqLqKm', // "password123"
  avatar: null,
  bio: null,
  status: 'ONLINE' as const,
  customStatus: null,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

export const mockUserResponse = {
  id: mockUser.id,
  email: mockUser.email,
  username: mockUser.username,
  avatar: mockUser.avatar,
  bio: mockUser.bio,
  status: mockUser.status,
  customStatus: mockUser.customStatus,
  createdAt: mockUser.createdAt,
};

export const mockUser2 = {
  id: 'user-456',
  email: 'user2@example.com',
  username: 'testuser2',
  passwordHash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqKjPqLqKm',
  avatar: null,
  bio: 'Test bio',
  status: 'ONLINE' as const,
  customStatus: 'Working on tests',
  createdAt: new Date('2024-01-02'),
  updatedAt: new Date('2024-01-02'),
};

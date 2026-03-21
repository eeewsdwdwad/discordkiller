import { db, CachedMessage, CachedServer, CachedChannel, CachedUser } from './db';

const MAX_MESSAGES_PER_CHANNEL = 1000;

class CacheService {
  // Messages
  async cacheMessages(channelId: string, messages: any[]) {
    const cachedMessages: CachedMessage[] = messages.map((msg) => ({
      ...msg,
      createdAt: new Date(msg.createdAt),
      editedAt: msg.editedAt ? new Date(msg.editedAt) : undefined,
    }));

    // Get existing messages for this channel
    const existingCount = await db.messages
      .where('channelId')
      .equals(channelId)
      .count();

    // If we're over the limit, remove oldest messages
    if (existingCount + cachedMessages.length > MAX_MESSAGES_PER_CHANNEL) {
      const toRemove = existingCount + cachedMessages.length - MAX_MESSAGES_PER_CHANNEL;
      const oldestMessages = await db.messages
        .where('channelId')
        .equals(channelId)
        .sortBy('createdAt');

      const idsToRemove = oldestMessages.slice(0, toRemove).map((m) => m.id);
      await db.messages.bulkDelete(idsToRemove);
    }

    await db.messages.bulkPut(cachedMessages);
  }

  async getCachedMessages(channelId: string): Promise<CachedMessage[]> {
    return db.messages
      .where('channelId')
      .equals(channelId)
      .sortBy('createdAt');
  }

  async cacheMessage(message: any) {
    const cachedMessage: CachedMessage = {
      ...message,
      createdAt: new Date(message.createdAt),
      editedAt: message.editedAt ? new Date(message.editedAt) : undefined,
    };

    await db.messages.put(cachedMessage);

    // Enforce message limit per channel
    const count = await db.messages
      .where('channelId')
      .equals(message.channelId)
      .count();

    if (count > MAX_MESSAGES_PER_CHANNEL) {
      const oldest = await db.messages
        .where('channelId')
        .equals(message.channelId)
        .sortBy('createdAt');

      if (oldest.length > 0) {
        await db.messages.delete(oldest[0].id);
      }
    }
  }

  async updateCachedMessage(message: any) {
    await db.messages.update(message.id, {
      ...message,
      editedAt: message.editedAt ? new Date(message.editedAt) : undefined,
    });
  }

  async deleteCachedMessage(messageId: string) {
    await db.messages.delete(messageId);
  }

  // Servers
  async cacheServers(servers: any[]) {
    const cachedServers: CachedServer[] = servers.map((server) => ({
      ...server,
      createdAt: new Date(server.createdAt),
      updatedAt: new Date(server.updatedAt),
      cachedAt: new Date(),
    }));

    await db.servers.bulkPut(cachedServers);
  }

  async getCachedServers(): Promise<CachedServer[]> {
    return db.servers.toArray();
  }

  async cacheServer(server: any) {
    const cachedServer: CachedServer = {
      ...server,
      createdAt: new Date(server.createdAt),
      updatedAt: new Date(server.updatedAt),
      cachedAt: new Date(),
    };

    await db.servers.put(cachedServer);
  }

  async deleteCachedServer(serverId: string) {
    await db.servers.delete(serverId);
    // Also delete associated channels
    await db.channels.where('serverId').equals(serverId).delete();
  }

  // Channels
  async cacheChannels(_serverId: string, channels: any[]) {
    const cachedChannels: CachedChannel[] = channels.map((channel) => ({
      ...channel,
      createdAt: new Date(channel.createdAt),
      updatedAt: new Date(channel.updatedAt),
      cachedAt: new Date(),
    }));

    await db.channels.bulkPut(cachedChannels);
  }

  async getCachedChannels(serverId: string): Promise<CachedChannel[]> {
    return db.channels.where('serverId').equals(serverId).toArray();
  }

  async cacheChannel(channel: any) {
    const cachedChannel: CachedChannel = {
      ...channel,
      createdAt: new Date(channel.createdAt),
      updatedAt: new Date(channel.updatedAt),
      cachedAt: new Date(),
    };

    await db.channels.put(cachedChannel);
  }

  async deleteCachedChannel(channelId: string) {
    await db.channels.delete(channelId);
    // Also delete associated messages
    await db.messages.where('channelId').equals(channelId).delete();
  }

  // User
  async cacheUser(user: any) {
    const cachedUser: CachedUser = {
      ...user,
      createdAt: new Date(user.createdAt),
      updatedAt: new Date(user.updatedAt),
      cachedAt: new Date(),
    };

    await db.users.put(cachedUser);
  }

  async getCachedUser(userId: string): Promise<CachedUser | undefined> {
    return db.users.get(userId);
  }

  // Settings
  async saveSetting(key: string, value: any) {
    await db.settings.put({
      key,
      value,
      updatedAt: new Date(),
    });
  }

  async getSetting(key: string): Promise<any> {
    const setting = await db.settings.get(key);
    return setting?.value;
  }

  // Clear all cache
  async clearCache() {
    await db.messages.clear();
    await db.servers.clear();
    await db.channels.clear();
    await db.users.clear();
    await db.settings.clear();
  }

  // Get cache statistics
  async getCacheStats() {
    const [messagesCount, serversCount, channelsCount, usersCount] = await Promise.all([
      db.messages.count(),
      db.servers.count(),
      db.channels.count(),
      db.users.count(),
    ]);

    return {
      messages: messagesCount,
      servers: serversCount,
      channels: channelsCount,
      users: usersCount,
    };
  }
}

export const cacheService = new CacheService();

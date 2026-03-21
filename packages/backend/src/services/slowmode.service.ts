import redis from '../config/redis.js';
import prisma from '../config/database.js';

export class SlowmodeService {
  private getRedisKey(channelId: string, userId: string): string {
    return `slowmode:${channelId}:${userId}`;
  }

  async checkSlowmode(
    channelId: string,
    userId: string,
    userRoles: string[]
  ): Promise<{ canSend: boolean; remainingSeconds?: number }> {
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      select: { slowmode: true, slowmodeExempt: true },
    });

    if (!channel || !channel.slowmode || channel.slowmode <= 0) {
      return { canSend: true };
    }

    const hasExemptRole = userRoles.some((roleId) =>
      channel.slowmodeExempt.includes(roleId)
    );

    if (hasExemptRole) {
      return { canSend: true };
    }

    const key = this.getRedisKey(channelId, userId);
    const lastMessageTime = await redis.get(key);

    if (!lastMessageTime) {
      return { canSend: true };
    }

    const lastTime = parseInt(lastMessageTime, 10);
    const now = Date.now();
    const elapsed = Math.floor((now - lastTime) / 1000);
    const remaining = channel.slowmode - elapsed;

    if (remaining > 0) {
      return { canSend: false, remainingSeconds: remaining };
    }

    return { canSend: true };
  }

  async recordMessage(channelId: string, userId: string): Promise<void> {
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      select: { slowmode: true },
    });

    if (!channel || !channel.slowmode || channel.slowmode <= 0) {
      return;
    }

    const key = this.getRedisKey(channelId, userId);
    const now = Date.now();
    await redis.setex(key, channel.slowmode + 5, now.toString());
  }

  async getRemainingTime(channelId: string, userId: string): Promise<number> {
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      select: { slowmode: true },
    });

    if (!channel || !channel.slowmode || channel.slowmode <= 0) {
      return 0;
    }

    const key = this.getRedisKey(channelId, userId);
    const lastMessageTime = await redis.get(key);

    if (!lastMessageTime) {
      return 0;
    }

    const lastTime = parseInt(lastMessageTime, 10);
    const now = Date.now();
    const elapsed = Math.floor((now - lastTime) / 1000);
    const remaining = Math.max(0, channel.slowmode - elapsed);

    return remaining;
  }

  async clearSlowmode(channelId: string, userId: string): Promise<void> {
    const key = this.getRedisKey(channelId, userId);
    await redis.del(key);
  }
}

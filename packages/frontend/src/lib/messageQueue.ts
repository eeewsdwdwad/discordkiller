import { db, QueuedMessage } from './db';
import { v4 as uuidv4 } from 'uuid';
import { useOfflineStore } from '../stores/offlineStore';

const MAX_RETRIES = 3;

class MessageQueueService {
  // Add message to queue
  async queueMessage(
    channelId: string,
    content: string,
    encrypted?: boolean,
    senderKeyId?: string
  ): Promise<QueuedMessage> {
    const queuedMessage: QueuedMessage = {
      id: uuidv4(),
      channelId,
      content,
      encrypted,
      senderKeyId,
      createdAt: new Date(),
      retries: 0,
      status: 'pending',
    };

    await db.messageQueue.add(queuedMessage);
    useOfflineStore.getState().incrementQueuedMessages();

    return queuedMessage;
  }

  // Get all pending messages
  async getPendingMessages(): Promise<QueuedMessage[]> {
    return db.messageQueue
      .where('status')
      .equals('pending')
      .sortBy('createdAt');
  }

  // Get queued messages for a specific channel
  async getChannelQueuedMessages(channelId: string): Promise<QueuedMessage[]> {
    return db.messageQueue
      .where('channelId')
      .equals(channelId)
      .sortBy('createdAt');
  }

  // Update message status
  async updateMessageStatus(id: string, status: 'pending' | 'sending' | 'failed') {
    await db.messageQueue.update(id, { status });
  }

  // Increment retry count
  async incrementRetries(id: string) {
    const message = await db.messageQueue.get(id);
    if (message) {
      await db.messageQueue.update(id, {
        retries: message.retries + 1,
        status: message.retries + 1 >= MAX_RETRIES ? 'failed' : 'pending',
      });
    }
  }

  // Remove message from queue
  async removeMessage(id: string) {
    await db.messageQueue.delete(id);
    useOfflineStore.getState().decrementQueuedMessages();
  }

  // Get queue count
  async getQueueCount(): Promise<number> {
    return db.messageQueue.count();
  }

  // Clear failed messages
  async clearFailedMessages() {
    const failedMessages = await db.messageQueue
      .where('status')
      .equals('failed')
      .toArray();

    await db.messageQueue.bulkDelete(failedMessages.map((m) => m.id));

    // Update count
    const count = await this.getQueueCount();
    useOfflineStore.getState().setQueuedMessagesCount(count);
  }

  // Clear all messages
  async clearQueue() {
    await db.messageQueue.clear();
    useOfflineStore.getState().setQueuedMessagesCount(0);
  }

  // Retry failed messages
  async retryFailedMessages() {
    const failedMessages = await db.messageQueue
      .where('status')
      .equals('failed')
      .toArray();

    for (const message of failedMessages) {
      await db.messageQueue.update(message.id, {
        status: 'pending',
        retries: 0,
      });
    }
  }
}

export const messageQueue = new MessageQueueService();

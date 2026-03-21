import { messageQueue } from './messageQueue';
import { cacheService } from './cacheService';
import { useOfflineStore } from '../stores/offlineStore';
import { useMessageStore } from '../stores/messageStore';
import api from './api';

class SyncService {
  private isSyncing = false;

  // Sync queued messages
  async syncMessages(): Promise<{ success: number; failed: number }> {
    if (this.isSyncing) {
      console.log('[Sync] Already syncing, skipping...');
      return { success: 0, failed: 0 };
    }

    this.isSyncing = true;
    let successCount = 0;
    let failedCount = 0;

    try {
      const pendingMessages = await messageQueue.getPendingMessages();
      console.log(`[Sync] Syncing ${pendingMessages.length} queued messages`);

      for (const queuedMsg of pendingMessages) {
        try {
          // Update status to sending
          await messageQueue.updateMessageStatus(queuedMsg.id, 'sending');

          // Send the message
          const response = await api.post('/messages', {
            channelId: queuedMsg.channelId,
            content: queuedMsg.content,
            encrypted: queuedMsg.encrypted,
            senderKeyId: queuedMsg.senderKeyId,
          });

          // Cache the sent message
          await cacheService.cacheMessage(response.data);

          // Remove from queue
          await messageQueue.removeMessage(queuedMsg.id);

          successCount++;
          console.log(`[Sync] Successfully sent message ${queuedMsg.id}`);
        } catch (error) {
          console.error(`[Sync] Failed to send message ${queuedMsg.id}:`, error);

          // Increment retry count
          await messageQueue.incrementRetries(queuedMsg.id);
          failedCount++;
        }
      }

      // Update last sync time
      useOfflineStore.getState().setLastSyncTime(new Date());

      console.log(`[Sync] Sync complete: ${successCount} success, ${failedCount} failed`);
    } finally {
      this.isSyncing = false;
    }

    return { success: successCount, failed: failedCount };
  }

  // Sync all data from server
  async syncFromServer(userId: string) {
    try {
      console.log('[Sync] Syncing data from server...');

      // Sync user profile
      const userResponse = await api.get('/auth/me');
      await cacheService.cacheUser(userResponse.data);

      // Sync servers
      const serversResponse = await api.get('/servers');
      await cacheService.cacheServers(serversResponse.data);

      // Sync channels for each server
      for (const server of serversResponse.data) {
        const channelsResponse = await api.get(`/servers/${server.id}/channels`);
        await cacheService.cacheChannels(server.id, channelsResponse.data);

        // Sync recent messages for each text channel
        for (const channel of channelsResponse.data) {
          if (channel.type === 'TEXT') {
            try {
              const messagesResponse = await api.get(`/messages/channels/${channel.id}`);
              await cacheService.cacheMessages(channel.id, messagesResponse.data);
            } catch (error) {
              console.error(`[Sync] Failed to sync messages for channel ${channel.id}:`, error);
            }
          }
        }
      }

      useOfflineStore.getState().setLastSyncTime(new Date());
      console.log('[Sync] Server sync complete');
    } catch (error) {
      console.error('[Sync] Failed to sync from server:', error);
      throw error;
    }
  }

  // Full sync (both directions)
  async fullSync(userId: string) {
    console.log('[Sync] Starting full sync...');

    // First sync queued messages to server
    await this.syncMessages();

    // Then sync data from server
    await this.syncFromServer(userId);

    console.log('[Sync] Full sync complete');
  }
}

export const syncService = new SyncService();

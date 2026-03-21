import { useState, useEffect } from 'react';
import { useOfflineStore } from '../stores/offlineStore';
import { cacheService } from '../lib/cacheService';
import { messageQueue } from '../lib/messageQueue';
import { syncService } from '../lib/syncService';
import { useAuthStore } from '../stores/authStore';
import { Wifi, WifiOff, Database, Trash2, RefreshCw, AlertCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function OfflineSettings() {
  const { isOnline, lastSyncTime, queuedMessagesCount } = useOfflineStore();
  const user = useAuthStore((state) => state.user);
  const [cacheStats, setCacheStats] = useState({
    messages: 0,
    servers: 0,
    channels: 0,
    users: 0,
  });
  const [isSyncing, setIsSyncing] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  useEffect(() => {
    loadCacheStats();
  }, []);

  const loadCacheStats = async () => {
    const stats = await cacheService.getCacheStats();
    setCacheStats(stats);
  };

  const handleSync = async () => {
    if (!user || isSyncing) return;

    setIsSyncing(true);
    try {
      await syncService.fullSync(user.id);
      await loadCacheStats();
    } catch (error) {
      console.error('Sync failed:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleClearCache = async () => {
    if (!confirm('Are you sure you want to clear all cached data?')) return;

    setIsClearing(true);
    try {
      await cacheService.clearCache();
      await loadCacheStats();
    } catch (error) {
      console.error('Failed to clear cache:', error);
    } finally {
      setIsClearing(false);
    }
  };

  const handleClearQueue = async () => {
    if (!confirm('Are you sure you want to clear the message queue?')) return;

    try {
      await messageQueue.clearQueue();
    } catch (error) {
      console.error('Failed to clear queue:', error);
    }
  };

  const handleRetryFailed = async () => {
    try {
      await messageQueue.retryFailedMessages();
      if (user && isOnline) {
        await syncService.syncMessages();
      }
    } catch (error) {
      console.error('Failed to retry messages:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-text-primary mb-2">Offline Mode</h2>
        <p className="text-text-secondary">
          Manage cached data and offline message queue
        </p>
      </div>

      {/* Connection Status */}
      <div className="bg-background-secondary rounded-lg p-4">
        <div className="flex items-center gap-3 mb-3">
          {isOnline ? (
            <Wifi className="h-5 w-5 text-green-500" />
          ) : (
            <WifiOff className="h-5 w-5 text-red-500" />
          )}
          <h3 className="text-lg font-semibold text-text-primary">
            {isOnline ? 'Online' : 'Offline'}
          </h3>
        </div>
        {lastSyncTime && (
          <p className="text-sm text-text-secondary">
            Last synced {formatDistanceToNow(lastSyncTime, { addSuffix: true })}
          </p>
        )}
      </div>

      {/* Message Queue */}
      <div className="bg-background-secondary rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <RefreshCw className="h-5 w-5 text-primary-500" />
            <h3 className="text-lg font-semibold text-text-primary">Message Queue</h3>
          </div>
          <span className="text-sm font-medium text-text-secondary">
            {queuedMessagesCount} queued
          </span>
        </div>
        <p className="text-sm text-text-secondary mb-4">
          Messages waiting to be sent when you're back online
        </p>
        <div className="flex gap-2">
          <button
            onClick={handleSync}
            disabled={!isOnline || isSyncing || !user}
            className="px-4 py-2 bg-primary-500 text-white rounded hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            {isSyncing ? 'Syncing...' : 'Sync Now'}
          </button>
          <button
            onClick={handleRetryFailed}
            disabled={!isOnline || queuedMessagesCount === 0}
            className="px-4 py-2 bg-background-tertiary text-text-primary rounded hover:bg-background-hover disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            Retry Failed
          </button>
          <button
            onClick={handleClearQueue}
            disabled={queuedMessagesCount === 0}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            Clear Queue
          </button>
        </div>
      </div>

      {/* Cache Statistics */}
      <div className="bg-background-secondary rounded-lg p-4">
        <div className="flex items-center gap-3 mb-4">
          <Database className="h-5 w-5 text-primary-500" />
          <h3 className="text-lg font-semibold text-text-primary">Cached Data</h3>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-sm text-text-secondary">Messages</p>
            <p className="text-2xl font-bold text-text-primary">{cacheStats.messages}</p>
          </div>
          <div>
            <p className="text-sm text-text-secondary">Servers</p>
            <p className="text-2xl font-bold text-text-primary">{cacheStats.servers}</p>
          </div>
          <div>
            <p className="text-sm text-text-secondary">Channels</p>
            <p className="text-2xl font-bold text-text-primary">{cacheStats.channels}</p>
          </div>
          <div>
            <p className="text-sm text-text-secondary">Users</p>
            <p className="text-2xl font-bold text-text-primary">{cacheStats.users}</p>
          </div>
        </div>
        <button
          onClick={handleClearCache}
          disabled={isClearing}
          className="w-full px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Trash2 className="h-4 w-4" />
          {isClearing ? 'Clearing...' : 'Clear All Cache'}
        </button>
      </div>

      {/* Info */}
      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
        <div className="flex gap-3">
          <AlertCircle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-text-primary mb-1">About Offline Mode</h4>
            <p className="text-sm text-text-secondary">
              NEXUS caches up to 1000 messages per channel for offline viewing. Messages sent
              while offline are queued and automatically synced when you reconnect.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

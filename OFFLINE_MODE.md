# Offline Mode Implementation

## Overview

NEXUS now supports offline mode with local caching and message queueing. Users can view cached messages, servers, and channels when offline, and messages sent while offline are automatically queued and synced when the connection is restored.

## Features

### 1. Local Caching (IndexedDB)
- **Messages**: Up to 1000 messages per channel
- **Servers**: All user's servers
- **Channels**: All channels in user's servers
- **User Profile**: Current user data
- **Settings**: App settings

### 2. Message Queue
- Messages sent while offline are queued locally
- Automatic sync when connection is restored
- Retry mechanism for failed messages (max 3 retries)
- Queue management UI in settings

### 3. Offline Indicator
- Visual indicator showing connection status
- Shows number of queued messages
- Displays last sync time

### 4. Automatic Sync
- Syncs queued messages on reconnect
- Syncs all data from server periodically
- Manual sync option in settings

## Architecture

### Database Schema (`lib/db.ts`)
```typescript
- messages: Cached messages with channel association
- servers: Cached server data
- channels: Cached channel data
- users: Cached user profiles
- messageQueue: Queued outgoing messages
- settings: App settings
```

### Services

#### Cache Service (`lib/cacheService.ts`)
Manages IndexedDB operations for caching data:
- `cacheMessages()` - Cache messages for a channel
- `getCachedMessages()` - Retrieve cached messages
- `cacheServers()` - Cache server list
- `cacheChannels()` - Cache channels for a server
- `clearCache()` - Clear all cached data

#### Message Queue (`lib/messageQueue.ts`)
Manages outgoing message queue:
- `queueMessage()` - Add message to queue
- `getPendingMessages()` - Get messages waiting to send
- `removeMessage()` - Remove message from queue
- `retryFailedMessages()` - Retry failed messages

#### Sync Service (`lib/syncService.ts`)
Handles synchronization:
- `syncMessages()` - Sync queued messages to server
- `syncFromServer()` - Sync data from server to cache
- `fullSync()` - Bidirectional sync

### Store Updates

#### Offline Store (`stores/offlineStore.ts`)
Tracks offline state:
- `isOnline` - Connection status
- `lastSyncTime` - Last successful sync
- `queuedMessagesCount` - Number of queued messages

#### Message Store
Enhanced with offline support:
- Falls back to cache when API fails
- Queues messages when offline
- Caches all messages automatically

#### Server/Channel Stores
Enhanced with offline support:
- Falls back to cache when API fails
- Caches data automatically

### Components

#### OfflineIndicator (`components/OfflineIndicator.tsx`)
Shows connection status and queued message count

#### OfflineSettings (`components/OfflineSettings.tsx`)
Manage offline mode:
- View cache statistics
- Manual sync
- Clear cache
- Manage message queue

### Hook

#### useOffline (`hooks/useOffline.ts`)
Monitors online/offline status and triggers sync

## Usage

### Viewing Cached Data
When offline, users can:
- View last 1000 messages per channel
- Browse servers and channels
- View user profiles

### Sending Messages Offline
1. User types and sends message while offline
2. Message is queued locally with "Sending..." status
3. When connection restored, message automatically syncs
4. Message updates with real data from server

### Managing Offline Data
Access offline settings through user settings:
- View cache statistics
- Manually trigger sync
- Clear cached data
- Retry failed messages
- Clear message queue

## Implementation Details

### Online/Offline Detection
```typescript
// Browser API
window.addEventListener('online', handleOnline);
window.addEventListener('offline', handleOffline);

// Socket.IO connection
socket.on('connect', () => {
  // Trigger sync
  syncService.fullSync(userId);
});
```

### Message Queueing
```typescript
if (!isOnline) {
  // Queue message
  const queuedMessage = await messageQueue.queueMessage(
    channelId,
    content,
    encrypted,
    senderKeyId
  );

  // Return temporary message
  return {
    id: queuedMessage.id,
    content,
    user: { username: 'Sending...' }
  };
}
```

### Cache Fallback
```typescript
try {
  // Try API
  const response = await api.get('/messages');
  await cacheService.cacheMessages(channelId, response.data);
  return response.data;
} catch (error) {
  // Fallback to cache
  return await cacheService.getCachedMessages(channelId);
}
```

## Testing

### Test Offline Mode
1. Open DevTools → Network tab
2. Set throttling to "Offline"
3. Try viewing messages (should show cached)
4. Try sending message (should queue)
5. Set back to "Online"
6. Message should sync automatically

### Test Message Queue
1. Go offline
2. Send multiple messages
3. Check offline settings - should show queued count
4. Go online
5. Messages should sync
6. Queue count should decrease

### Test Cache
1. Browse channels while online
2. Go offline
3. Switch between channels
4. Should see cached messages
5. Check offline settings for cache stats

## Configuration

### Cache Limits
```typescript
const MAX_MESSAGES_PER_CHANNEL = 1000; // in cacheService.ts
const MAX_RETRIES = 3; // in messageQueue.ts
```

### Database Name
```typescript
new Dexie('NexusDB'); // in db.ts
```

## Browser Support

Requires browsers with:
- IndexedDB support
- Online/Offline events
- Modern JavaScript (ES2020+)

Supported browsers:
- Chrome 80+
- Firefox 75+
- Safari 14+
- Edge 80+

## Future Enhancements

- [ ] Conflict resolution for concurrent edits
- [ ] Selective sync (only changed data)
- [ ] Background sync API
- [ ] Service worker for true offline support
- [ ] Compression for cached data
- [ ] Encryption for cached data
- [ ] Cache expiration policies
- [ ] Offline file uploads

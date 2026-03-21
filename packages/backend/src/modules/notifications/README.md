# Notification System

Complete push notification system for NEXUS with Web Push API, notification center UI, and granular settings.

## Features

### Backend
- **Notification Service**: Processes and creates notifications based on user settings
- **Notification Triggers**:
  - @mentions (username, user ID, @everyone, @here)
  - Direct messages
  - Keyword matches
  - All messages (configurable)
- **Notification Settings**:
  - Per-channel overrides
  - Per-server overrides
  - Global defaults
  - Notification levels: ALL, MENTIONS, NONE
  - Custom keywords
  - Do-not-disturb scheduling
  - Sound and desktop notification toggles
- **REST API Endpoints**:
  - `GET /api/notifications` - Get paginated notifications
  - `GET /api/notifications/unread-count` - Get unread count
  - `PATCH /api/notifications/:id/read` - Mark as read
  - `PATCH /api/notifications/read-all` - Mark all as read
  - `GET /api/notifications/settings` - Get settings
  - `PUT /api/notifications/settings` - Update settings
  - `DELETE /api/notifications/settings` - Delete settings
- **Socket.IO Events**:
  - `notification:new` - Real-time notification delivery

### Frontend
- **NotificationCenter Component**: Bell icon with unread badge and dropdown panel
- **NotificationSettings Component**: Modal for configuring notification preferences
- **Notification Store**: Zustand store managing notification state
- **useNotifications Hook**: Initializes notification system and Socket.IO listeners
- **Browser Notifications**: Native desktop notifications with permission handling
- **Sound System**: Web Audio API-generated notification sound
- **Auto-navigation**: Click notifications to jump to relevant channel/message

## Database Schema

```prisma
enum NotificationLevel {
  ALL
  MENTIONS
  NONE
}

model NotificationSettings {
  id             String            @id @default(uuid())
  userId         String
  serverId       String?
  channelId      String?
  level          NotificationLevel @default(ALL)
  keywords       String[]
  muteUntil      DateTime?
  soundEnabled   Boolean           @default(true)
  desktopEnabled Boolean           @default(true)
  createdAt      DateTime          @default(now())
  updatedAt      DateTime          @updatedAt

  @@unique([userId, serverId, channelId])
}

model Notification {
  id        String   @id @default(uuid())
  userId    String
  type      String
  title     String
  body      String
  data      Json?
  read      Boolean  @default(false)
  createdAt DateTime @default(now())

  @@index([userId, read])
}
```

## Usage

### Backend - Triggering Notifications

The notification service automatically processes messages and creates notifications:

```typescript
import { NotificationService } from './modules/notifications/notifications.service';

// In message controller
const notificationService = new NotificationService(io);
await notificationService.processMessageNotification(message, channel, serverId);
```

### Frontend - Using Notifications

1. **Add NotificationCenter to your layout**:
```tsx
import { NotificationCenter } from './components/NotificationCenter';

<NotificationCenter />
```

2. **Initialize notifications in App.tsx**:
```tsx
import { useNotifications } from './hooks/useNotifications';

function App() {
  useNotifications(); // Initializes notification system
  // ...
}
```

3. **Configure notification settings**:
```tsx
import { NotificationSettings } from './components/NotificationSettings';

<NotificationSettings
  isOpen={isOpen}
  onClose={onClose}
  serverId={serverId}
  channelId={channelId}
/>
```

## Settings Hierarchy

Notification settings follow a hierarchy (most specific wins):
1. Channel-specific settings
2. Server-specific settings
3. Global settings
4. Default settings (ALL notifications enabled)

## Notification Types

- `mention` - User was mentioned in a message
- `keyword` - Message contains a user's keyword
- `message` - Regular message (when level is ALL)

## Testing

Run backend tests:
```bash
cd packages/backend
npm test -- notifications
```

## API Examples

### Get Notifications
```bash
GET /api/notifications?limit=50&offset=0&unreadOnly=true
```

### Update Settings
```bash
PUT /api/notifications/settings
{
  "serverId": "server-id",
  "channelId": "channel-id",
  "level": "MENTIONS",
  "keywords": ["urgent", "important"],
  "soundEnabled": true,
  "desktopEnabled": true
}
```

### Mute for 1 hour
```bash
PUT /api/notifications/settings
{
  "serverId": "server-id",
  "muteUntil": "2026-03-21T13:00:00Z"
}
```

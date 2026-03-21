# Message Pinning System Implementation

## Database Schema Changes

### Manual Schema Update Required

Add the following to your `packages/backend/prisma/schema.prisma`:

1. **Add to User model** (after line 32):
```prisma
pinnedMessages PinnedMessage[]
```

2. **Add to Server model** (after line 49):
```prisma
serverMetrics ServerMetric[] @relation("ServerMetrics")
```

3. **Add to Channel model** (after line 92):
```prisma
pinnedMessages PinnedMessage[]
```

4. **Add to Message model** (after line 106):
```prisma
pinnedMessage PinnedMessage?
```

5. **Fix ChannelType enum** (replace lines 74-78):
```prisma
enum ChannelType {
  TEXT
  VOICE
}
```

6. **Add PinnedMessage model** (after Role model, before "// Browser Profile Management"):
```prisma
model PinnedMessage {
  id        String   @id @default(uuid())
  messageId String   @unique @map("message_id")
  channelId String   @map("channel_id")
  pinnedBy  String   @map("pinned_by")
  pinnedAt  DateTime @default(now()) @map("pinned_at")

  message Message @relation(fields: [messageId], references: [id], onDelete: Cascade)
  channel Channel @relation(fields: [channelId], references: [id], onDelete: Cascade)
  user    User    @relation(fields: [pinnedBy], references: [id])

  @@index([channelId])
  @@map("pinned_messages")
}
```

7. **Update ServerMetric model** (line 345):
```prisma
server Server @relation("ServerMetrics", fields: [serverId], references: [id], onDelete: Cascade)
```

### Run Migration

```bash
cd packages/backend
npx prisma migrate dev --name add_pinned_messages
npx prisma generate
```

Or apply the SQL migration directly:
```bash
psql $DATABASE_URL < prisma/migrations/add_pinned_messages.sql
```

## Backend Integration

### 1. Register Routes

Add to `packages/backend/src/index.ts` or your main router file:

```typescript
import pinsRoutes from './modules/pins/pins.routes.js';

// Add with other routes
app.use('/api/messages', pinsRoutes);
```

### 2. Socket.IO Events

The following events are emitted:
- `message:pin` - When a message is pinned
- `message:unpin` - When a message is unpinned

## Frontend Integration

### 1. Add to Channel Component

```typescript
import { useState } from 'react';
import { Pin } from 'lucide-react';
import PinnedMessages from '../components/PinnedMessages';
import { useAuth } from '../hooks/useAuth';

// In your channel component:
const [showPinnedMessages, setShowPinnedMessages] = useState(false);
const { user } = useAuth();

// Check if user can manage pins (admin/owner)
const canManagePins = currentMember?.role === 'ADMIN' || currentMember?.role === 'OWNER';

// Add button to channel header:
<button
  onClick={() => setShowPinnedMessages(true)}
  className="flex items-center gap-2 px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded transition-colors"
>
  <Pin className="w-4 h-4" />
  <span>Pins</span>
</button>

// Add modal:
{showPinnedMessages && (
  <PinnedMessages
    channelId={channelId}
    onClose={() => setShowPinnedMessages(false)}
    canManagePins={canManagePins}
  />
)}
```

### 2. Add Message Actions

In your message component:

```typescript
import MessageActions from '../components/MessageActions';
import { api } from '../lib/api';

const handlePin = async (messageId: string) => {
  try {
    await api.post(`/api/messages/${messageId}/pin`);
    // Update UI
  } catch (error) {
    console.error('Failed to pin message:', error);
  }
};

const handleUnpin = async (messageId: string) => {
  try {
    await api.delete(`/api/messages/${messageId}/unpin`);
    // Update UI
  } catch (error) {
    console.error('Failed to unpin message:', error);
  }
};

// In message render:
<MessageActions
  messageId={message.id}
  isOwnMessage={message.userId === user?.id}
  isPinned={message.pinnedMessage != null}
  canManagePins={canManagePins}
  onEdit={() => handleEdit(message.id)}
  onDelete={() => handleDelete(message.id)}
  onPin={() => handlePin(message.id)}
  onUnpin={() => handleUnpin(message.id)}
/>
```

### 3. Socket.IO Listeners

Add to your channel component:

```typescript
useEffect(() => {
  if (!socket) return;

  socket.on('message:pin', ({ messageId, pinnedMessage }) => {
    // Update message state to show it's pinned
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId ? { ...msg, pinnedMessage } : msg
      )
    );
  });

  socket.on('message:unpin', ({ messageId }) => {
    // Update message state to show it's unpinned
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId ? { ...msg, pinnedMessage: null } : msg
      )
    );
  });

  return () => {
    socket.off('message:pin');
    socket.off('message:unpin');
  };
}, [socket]);
```

## Features

- ✅ Pin messages (admin/owner only)
- ✅ Unpin messages (admin/owner only)
- ✅ View all pinned messages in a channel
- ✅ Pin limit of 500 per channel
- ✅ Real-time pin/unpin notifications via Socket.IO
- ✅ Pin indicator on messages
- ✅ Pinned messages panel with metadata

## API Endpoints

- `POST /api/messages/:id/pin` - Pin a message
- `DELETE /api/messages/:id/unpin` - Unpin a message
- `GET /api/channels/:id/pins` - Get all pinned messages for a channel

## Permissions

Only server admins and owners can pin/unpin messages. The backend validates permissions before allowing pin operations.

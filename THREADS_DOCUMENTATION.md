# Threads System Documentation

## Overview

NEXUS implements a powerful nested threads system that allows unlimited depth threading - surpassing Discord's single-level limitation. Users can create threads from any message, including messages within other threads, enabling focused discussions without cluttering the main channel.

## Features

- ✅ Create threads from any message
- ✅ Unlimited nesting depth (threads within threads)
- ✅ Thread list view with activity tracking
- ✅ Thread navigation with breadcrumbs
- ✅ Unread indicators for threads
- ✅ Thread archiving
- ✅ Real-time updates via Socket.IO
- ✅ Thread participant tracking

## Database Schema

### Thread Model
```prisma
model Thread {
  id              String    @id @default(uuid())
  channelId       String    @map("channel_id")
  parentMessageId String    @map("parent_message_id")
  name            String?
  archived        Boolean   @default(false)
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  channel  Channel   @relation(fields: [channelId], references: [id], onDelete: Cascade)
  messages Message[]
}
```

### Message Model (Updated)
```prisma
model Message {
  // ... existing fields
  threadId  String?   @map("thread_id")
  thread    Thread?   @relation(fields: [threadId], references: [id], onDelete: Cascade)
}
```

## API Endpoints

### Create Thread
```http
POST /api/channels/:channelId/messages/:messageId/threads
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Thread Name" // optional
}
```

**Response:**
```json
{
  "id": "uuid",
  "channelId": "uuid",
  "parentMessageId": "uuid",
  "name": "Thread Name",
  "archived": false,
  "createdAt": "2026-03-21T10:00:00Z",
  "updatedAt": "2026-03-21T10:00:00Z"
}
```

### Get Channel Threads
```http
GET /api/channels/:channelId/threads?archived=false
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": "uuid",
    "channelId": "uuid",
    "parentMessageId": "uuid",
    "name": "Thread Name",
    "archived": false,
    "createdAt": "2026-03-21T10:00:00Z",
    "updatedAt": "2026-03-21T10:00:00Z",
    "_count": {
      "messages": 5
    },
    "messages": [
      {
        "id": "uuid",
        "content": "Latest message",
        "createdAt": "2026-03-21T10:05:00Z",
        "user": {
          "id": "uuid",
          "username": "johndoe",
          "avatar": "url"
        }
      }
    ]
  }
]
```

### Get Thread Details
```http
GET /api/threads/:threadId
Authorization: Bearer <token>
```

### Get Thread Messages
```http
GET /api/threads/:threadId/messages?limit=50&before=<timestamp>
Authorization: Bearer <token>
```

### Update Thread
```http
PATCH /api/threads/:threadId
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "New Thread Name",
  "archived": true
}
```

### Delete Thread
```http
DELETE /api/threads/:threadId
Authorization: Bearer <token>
```

**Note:** Requires ADMIN or OWNER role. Deletes thread and all messages within it.

### Create Thread Message
```http
POST /api/threads/:threadId/messages
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Message content"
}
```

## Socket.IO Events

### Client → Server

#### Join Thread
```javascript
socket.emit('thread:join', threadId);
```

#### Leave Thread
```javascript
socket.emit('thread:leave', threadId);
```

### Server → Client

#### Thread Created
```javascript
socket.on('thread:created', (thread) => {
  console.log('New thread created:', thread);
});
```

#### Thread Updated
```javascript
socket.on('thread:updated', (thread) => {
  console.log('Thread updated:', thread);
});
```

#### Thread Deleted
```javascript
socket.on('thread:deleted', ({ id }) => {
  console.log('Thread deleted:', id);
});
```

#### New Thread Message
```javascript
socket.on('thread:message', (message) => {
  console.log('New message in thread:', message);
});
```

## Frontend Components

### ThreadList
Displays all threads in a channel with filtering and actions.

```tsx
import { ThreadList } from '@/components/ThreadList';

<ThreadList
  channelId={channelId}
  threads={threads}
  onThreadClick={(threadId) => openThread(threadId)}
  onArchiveThread={(threadId) => archiveThread(threadId)}
  onDeleteThread={(threadId) => deleteThread(threadId)}
/>
```

### ThreadView
Full thread view with messages and reply functionality.

```tsx
import { ThreadView } from '@/components/ThreadView';

<ThreadView
  threadId={threadId}
  onClose={() => closeThread()}
  socket={socket}
/>
```

### CreateThreadModal
Modal for creating a new thread from a message.

```tsx
import { CreateThreadModal } from '@/components/CreateThreadModal';

<CreateThreadModal
  messageId={messageId}
  channelId={channelId}
  messageContent={messageContent}
  onClose={() => setShowModal(false)}
  onThreadCreated={(threadId) => openThread(threadId)}
/>
```

### ThreadButton
Button to create or open a thread from a message.

```tsx
import { ThreadButton } from '@/components/ThreadButton';

<ThreadButton
  messageId={messageId}
  hasThread={hasThread}
  threadId={threadId}
  replyCount={replyCount}
  onCreateThread={(messageId) => createThread(messageId)}
  onOpenThread={(threadId) => openThread(threadId)}
/>
```

### ThreadNavigation
Breadcrumb navigation for nested threads.

```tsx
import { ThreadNavigation } from '@/components/ThreadNavigation';

<ThreadNavigation
  breadcrumbs={[
    { id: channelId, name: 'general', type: 'channel' },
    { id: threadId, name: 'Thread 1', type: 'thread' }
  ]}
  onNavigate={(id, type) => navigate(id, type)}
/>
```

## Frontend Hooks

### useThreads
Hook for managing threads in a channel.

```tsx
import { useThreads } from '@/hooks/useThreads';

const {
  threads,
  loading,
  error,
  loadThreads,
  createThread,
  updateThread,
  deleteThread,
  archiveThread,
} = useThreads(channelId);

// Create a thread
const thread = await createThread(messageId, 'Thread Name');

// Archive a thread
await archiveThread(threadId);

// Delete a thread
await deleteThread(threadId);
```

### useThread
Hook for managing a single thread and its messages.

```tsx
import { useThread } from '@/hooks/useThreads';

const {
  thread,
  messages,
  loading,
  error,
  loadThread,
  loadMessages,
  sendMessage,
  addMessage,
} = useThread(threadId);

// Send a message
await sendMessage('Hello from thread!');

// Add message from socket event
socket.on('thread:message', (message) => {
  addMessage(message);
});
```

## Usage Example

### Complete Integration

```tsx
import React, { useState, useEffect } from 'react';
import { useThreads } from '@/hooks/useThreads';
import { ThreadList } from '@/components/ThreadList';
import { ThreadView } from '@/components/ThreadView';
import { MessageItem } from '@/components/MessageItem';

const ChannelView = ({ channelId, socket }) => {
  const [activeThreadId, setActiveThreadId] = useState(null);
  const { threads, createThread, archiveThread, deleteThread } = useThreads(channelId);

  useEffect(() => {
    // Listen for thread events
    socket.on('thread:created', (thread) => {
      console.log('New thread:', thread);
    });

    socket.on('thread:updated', (thread) => {
      console.log('Thread updated:', thread);
    });

    return () => {
      socket.off('thread:created');
      socket.off('thread:updated');
    };
  }, [socket]);

  return (
    <div className="flex h-full">
      {/* Main channel view */}
      <div className="flex-1">
        {/* Messages with thread buttons */}
        {messages.map((message) => (
          <MessageItem
            key={message.id}
            message={message}
            channelId={channelId}
            currentUserId={currentUserId}
            onThreadOpen={(threadId) => setActiveThreadId(threadId)}
          />
        ))}
      </div>

      {/* Thread sidebar */}
      <div className="w-80 border-l">
        {activeThreadId ? (
          <ThreadView
            threadId={activeThreadId}
            onClose={() => setActiveThreadId(null)}
            socket={socket}
          />
        ) : (
          <ThreadList
            channelId={channelId}
            threads={threads}
            onThreadClick={(threadId) => setActiveThreadId(threadId)}
            onArchiveThread={archiveThread}
            onDeleteThread={deleteThread}
          />
        )}
      </div>
    </div>
  );
};
```

## Testing

Run the test suite:

```bash
cd packages/backend
npm test src/modules/threads/threads.test.ts
```

## Performance Considerations

- Thread messages are paginated (default 50 per request)
- Archived threads are filtered by default
- Socket.IO rooms prevent unnecessary broadcasts
- Database indexes on `channelId`, `parentMessageId`, and `threadId`

## Security

- All endpoints require authentication
- Users must be channel members to access threads
- Only ADMIN/OWNER can delete threads
- Thread archiving available to all members
- Cascade deletion ensures data integrity

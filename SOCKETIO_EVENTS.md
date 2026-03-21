# NEXUS Socket.IO Events Specification

**Version**: 1.0  
**Date**: 2026-03-21  
**WebSocket URL**: `ws://localhost:3000`

---

## Connection & Authentication

### Client → Server: `authenticate`

Authenticate the socket connection with JWT token.

**Payload:**
```json
{
  "token": "jwt_access_token"
}
```

**Response:**
```json
{
  "success": true,
  "userId": "uuid",
  "username": "username"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Invalid token"
}
```

---

### Server → Client: `authenticated`

Confirmation of successful authentication.

**Payload:**
```json
{
  "userId": "uuid",
  "username": "username"
}
```

---

### Server → Client: `auth_error`

Authentication failed.

**Payload:**
```json
{
  "error": "Invalid or expired token"
}
```

---

## Presence Events

### Client → Server: `presence:update`

Update user's online status.

**Payload:**
```json
{
  "status": "online" | "away" | "dnd" | "offline"
}
```

---

### Server → Client: `presence:user_online`

Broadcast when a user comes online.

**Payload:**
```json
{
  "userId": "uuid",
  "username": "username",
  "status": "online"
}
```

---

### Server → Client: `presence:user_offline`

Broadcast when a user goes offline.

**Payload:**
```json
{
  "userId": "uuid",
  "username": "username"
}
```

---

### Server → Client: `presence:user_status_change`

Broadcast when a user changes status.

**Payload:**
```json
{
  "userId": "uuid",
  "status": "away" | "dnd" | "online"
}
```

---

## Channel Events

### Client → Server: `channel:join`

Join a channel room to receive messages.

**Payload:**
```json
{
  "channelId": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "channelId": "uuid"
}
```

---

### Client → Server: `channel:leave`

Leave a channel room.

**Payload:**
```json
{
  "channelId": "uuid"
}
```

**Response:**
```json
{
  "success": true
}
```

---

### Server → Client: `channel:user_joined`

Broadcast when a user joins a channel.

**Payload:**
```json
{
  "channelId": "uuid",
  "userId": "uuid",
  "username": "username"
}
```

---

### Server → Client: `channel:user_left`

Broadcast when a user leaves a channel.

**Payload:**
```json
{
  "channelId": "uuid",
  "userId": "uuid"
}
```

---

## Message Events

### Client → Server: `message:send`

Send a message to a channel.

**Payload:**
```json
{
  "channelId": "uuid",
  "content": "Message content",
  "tempId": "client-generated-temp-id"
}
```

**Response (Acknowledgment):**
```json
{
  "success": true,
  "tempId": "client-generated-temp-id",
  "message": {
    "id": "uuid",
    "channelId": "uuid",
    "userId": "uuid",
    "username": "username",
    "avatar": "url",
    "content": "Message content",
    "createdAt": "2026-03-21T10:00:00Z"
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "tempId": "client-generated-temp-id",
  "error": "Message too long"
}
```

---

### Server → Client: `message:new`

Broadcast new message to all channel members.

**Payload:**
```json
{
  "id": "uuid",
  "channelId": "uuid",
  "userId": "uuid",
  "username": "username",
  "avatar": "url",
  "content": "Message content",
  "createdAt": "2026-03-21T10:00:00Z"
}
```

---

### Client → Server: `message:edit`

Edit an existing message.

**Payload:**
```json
{
  "messageId": "uuid",
  "content": "Updated content"
}
```

**Response:**
```json
{
  "success": true,
  "message": {
    "id": "uuid",
    "content": "Updated content",
    "editedAt": "2026-03-21T10:05:00Z"
  }
}
```

---

### Server → Client: `message:edited`

Broadcast message edit to all channel members.

**Payload:**
```json
{
  "id": "uuid",
  "channelId": "uuid",
  "content": "Updated content",
  "editedAt": "2026-03-21T10:05:00Z"
}
```

---

### Client → Server: `message:delete`

Delete a message.

**Payload:**
```json
{
  "messageId": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "messageId": "uuid"
}
```

---

### Server → Client: `message:deleted`

Broadcast message deletion to all channel members.

**Payload:**
```json
{
  "id": "uuid",
  "channelId": "uuid"
}
```

---

## Typing Indicator Events

### Client → Server: `typing:start`

Indicate user started typing.

**Payload:**
```json
{
  "channelId": "uuid"
}
```

---

### Server → Client: `typing:user_typing`

Broadcast typing indicator to channel members.

**Payload:**
```json
{
  "channelId": "uuid",
  "userId": "uuid",
  "username": "username"
}
```

---

### Client → Server: `typing:stop`

Indicate user stopped typing.

**Payload:**
```json
{
  "channelId": "uuid"
}
```

---

### Server → Client: `typing:user_stopped`

Broadcast typing stopped to channel members.

**Payload:**
```json
{
  "channelId": "uuid",
  "userId": "uuid"
}
```

---

## Direct Message Events

### Client → Server: `dm:join`

Join a DM channel room.

**Payload:**
```json
{
  "dmChannelId": "uuid"
}
```

**Response:**
```json
{
  "success": true,
  "dmChannelId": "uuid"
}
```

---

### Client → Server: `dm:send`

Send a direct message.

**Payload:**
```json
{
  "dmChannelId": "uuid",
  "content": "Message content",
  "tempId": "client-generated-temp-id"
}
```

**Response:**
```json
{
  "success": true,
  "tempId": "client-generated-temp-id",
  "message": {
    "id": "uuid",
    "dmChannelId": "uuid",
    "userId": "uuid",
    "username": "username",
    "avatar": "url",
    "content": "Message content",
    "createdAt": "2026-03-21T10:00:00Z"
  }
}
```

---

### Server → Client: `dm:new`

Broadcast new DM to participants.

**Payload:**
```json
{
  "id": "uuid",
  "dmChannelId": "uuid",
  "userId": "uuid",
  "username": "username",
  "avatar": "url",
  "content": "Message content",
  "createdAt": "2026-03-21T10:00:00Z"
}
```

---

### Client → Server: `dm:typing`

Indicate typing in DM.

**Payload:**
```json
{
  "dmChannelId": "uuid"
}
```

---

### Server → Client: `dm:user_typing`

Broadcast DM typing indicator.

**Payload:**
```json
{
  "dmChannelId": "uuid",
  "userId": "uuid",
  "username": "username"
}
```

---

## Server Events

### Server → Client: `server:updated`

Broadcast server updates to all members.

**Payload:**
```json
{
  "serverId": "uuid",
  "name": "Updated Server Name",
  "icon": "url"
}
```

---

### Server → Client: `server:member_joined`

Broadcast when a new member joins the server.

**Payload:**
```json
{
  "serverId": "uuid",
  "member": {
    "id": "uuid",
    "userId": "uuid",
    "username": "username",
    "avatar": "url",
    "role": "MEMBER",
    "joinedAt": "2026-03-21T10:00:00Z"
  }
}
```

---

### Server → Client: `server:member_left`

Broadcast when a member leaves the server.

**Payload:**
```json
{
  "serverId": "uuid",
  "userId": "uuid"
}
```

---

### Server → Client: `server:member_updated`

Broadcast when a member's role changes.

**Payload:**
```json
{
  "serverId": "uuid",
  "userId": "uuid",
  "role": "ADMIN"
}
```

---

### Server → Client: `server:channel_created`

Broadcast when a new channel is created.

**Payload:**
```json
{
  "serverId": "uuid",
  "channel": {
    "id": "uuid",
    "name": "new-channel",
    "type": "TEXT",
    "position": 1
  }
}
```

---

### Server → Client: `server:channel_updated`

Broadcast when a channel is updated.

**Payload:**
```json
{
  "serverId": "uuid",
  "channelId": "uuid",
  "name": "updated-channel",
  "position": 2
}
```

---

### Server → Client: `server:channel_deleted`

Broadcast when a channel is deleted.

**Payload:**
```json
{
  "serverId": "uuid",
  "channelId": "uuid"
}
```

---

### Server → Client: `server:role_created`

Broadcast when a new role is created.

**Payload:**
```json
{
  "serverId": "uuid",
  "role": {
    "id": "uuid",
    "name": "Moderator",
    "permissions": 96,
    "color": "#10B981",
    "position": 2
  }
}
```

---

### Server → Client: `server:role_updated`

Broadcast when a role is updated.

**Payload:**
```json
{
  "serverId": "uuid",
  "roleId": "uuid",
  "name": "Senior Moderator",
  "permissions": 112,
  "color": "#3B82F6"
}
```

---

### Server → Client: `server:role_deleted`

Broadcast when a role is deleted.

**Payload:**
```json
{
  "serverId": "uuid",
  "roleId": "uuid"
}
```

---

## Error Events

### Server → Client: `error`

General error event.

**Payload:**
```json
{
  "code": "PERMISSION_DENIED",
  "message": "You don't have permission to perform this action",
  "context": {
    "action": "message:send",
    "channelId": "uuid"
  }
}
```

**Error Codes:**
- `AUTHENTICATION_REQUIRED`: User not authenticated
- `PERMISSION_DENIED`: Insufficient permissions
- `RATE_LIMIT_EXCEEDED`: Too many requests
- `INVALID_PAYLOAD`: Invalid event payload
- `RESOURCE_NOT_FOUND`: Channel/server not found
- `VALIDATION_ERROR`: Data validation failed

---

## Connection Events

### Server → Client: `connect`

Socket.IO built-in connection event.

---

### Server → Client: `disconnect`

Socket.IO built-in disconnection event.

**Payload:**
```json
{
  "reason": "transport close" | "client namespace disconnect" | "server namespace disconnect"
}
```

---

### Client → Server: `ping`

Heartbeat to keep connection alive.

**Response:**
```json
{
  "timestamp": 1711015200000
}
```

---

## Room Structure

### Channel Rooms
- Format: `channel:{channelId}`
- Purpose: Broadcast messages to channel members
- Auto-join: When user joins channel
- Auto-leave: When user leaves channel or disconnects

### Server Rooms
- Format: `server:{serverId}`
- Purpose: Broadcast server-wide events
- Auto-join: When user connects (for all their servers)
- Auto-leave: When user disconnects

### DM Rooms
- Format: `dm:{dmChannelId}`
- Purpose: Broadcast DMs to participants
- Auto-join: When user opens DM
- Auto-leave: When user closes DM or disconnects

### User Rooms
- Format: `user:{userId}`
- Purpose: Send events to specific user
- Auto-join: When user connects
- Auto-leave: When user disconnects

---

## Client Implementation Example

```typescript
import { io, Socket } from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;

  connect(token: string) {
    this.socket = io('http://localhost:3000', {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      console.log('Connected to server');
    });

    this.socket.on('authenticated', (data) => {
      console.log('Authenticated:', data);
    });

    this.socket.on('message:new', (message) => {
      // Handle new message
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  }

  joinChannel(channelId: string) {
    this.socket?.emit('channel:join', { channelId }, (response) => {
      if (response.success) {
        console.log('Joined channel:', channelId);
      }
    });
  }

  sendMessage(channelId: string, content: string, tempId: string) {
    this.socket?.emit('message:send', 
      { channelId, content, tempId },
      (response) => {
        if (response.success) {
          console.log('Message sent:', response.message);
        } else {
          console.error('Failed to send:', response.error);
        }
      }
    );
  }

  disconnect() {
    this.socket?.disconnect();
  }
}
```

---

## Server Implementation Example

```typescript
import { Server } from 'socket.io';
import { verifyToken } from './utils/jwt';

export const setupSocketIO = (io: Server) => {
  // Authentication middleware
  io.use(async (socket, next) => {
    const token = socket.handshake.auth.token;
    
    try {
      const payload = verifyToken(token);
      socket.data.userId = payload.userId;
      socket.data.email = payload.email;
      next();
    } catch (error) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.data.userId;
    
    // Join user's personal room
    socket.join(`user:${userId}`);
    
    // Join all user's server rooms
    const servers = await getUserServers(userId);
    servers.forEach(server => {
      socket.join(`server:${server.id}`);
    });

    // Broadcast user online
    io.emit('presence:user_online', {
      userId,
      username: socket.data.username,
      status: 'online'
    });

    // Handle channel join
    socket.on('channel:join', async ({ channelId }, callback) => {
      const hasAccess = await checkChannelAccess(userId, channelId);
      
      if (hasAccess) {
        socket.join(`channel:${channelId}`);
        callback({ success: true, channelId });
      } else {
        callback({ success: false, error: 'Access denied' });
      }
    });

    // Handle message send
    socket.on('message:send', async ({ channelId, content, tempId }, callback) => {
      try {
        const message = await createMessage(userId, channelId, content);
        
        // Broadcast to channel
        io.to(`channel:${channelId}`).emit('message:new', message);
        
        // Acknowledge to sender
        callback({ success: true, tempId, message });
      } catch (error) {
        callback({ success: false, tempId, error: error.message });
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      io.emit('presence:user_offline', { userId });
    });
  });
};
```

---

## Rate Limiting

### Per-User Limits
- `message:send`: 5 per second
- `typing:start`: 1 per 3 seconds
- `channel:join`: 10 per minute
- `presence:update`: 1 per 10 seconds

### Implementation
```typescript
const rateLimits = new Map<string, number[]>();

function checkRateLimit(userId: string, event: string, limit: number, window: number): boolean {
  const key = `${userId}:${event}`;
  const now = Date.now();
  const timestamps = rateLimits.get(key) || [];
  
  // Remove old timestamps
  const recent = timestamps.filter(t => now - t < window);
  
  if (recent.length >= limit) {
    return false;
  }
  
  recent.push(now);
  rateLimits.set(key, recent);
  return true;
}
```

---

## Acknowledgments

All client-to-server events should use acknowledgments for reliability:

```typescript
// Client
socket.emit('message:send', payload, (response) => {
  if (response.success) {
    // Handle success
  } else {
    // Handle error
  }
});

// Server
socket.on('message:send', async (payload, callback) => {
  try {
    const result = await handleMessage(payload);
    callback({ success: true, ...result });
  } catch (error) {
    callback({ success: false, error: error.message });
  }
});
```

---

## Reconnection Strategy

### Client Behavior
1. Attempt reconnection with exponential backoff
2. Re-authenticate on reconnection
3. Re-join all active channels
4. Fetch missed messages (use last message timestamp)
5. Update UI to show reconnection status

### Server Behavior
1. Clean up user's rooms on disconnect
2. Broadcast offline status after 30s timeout
3. Store pending messages in Redis for offline users
4. Deliver pending messages on reconnection

---

**Document Version**: 1.0  
**Last Updated**: 2026-03-21

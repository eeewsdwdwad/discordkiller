# API Documentation

## Authentication

All authenticated endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <access_token>
```

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "username",
  "password": "password123"
}
```

**Response (201):**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "username",
    "avatar": null,
    "status": "OFFLINE"
  },
  "accessToken": "jwt_token",
  "refreshToken": "jwt_token"
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Refresh Token
```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "refresh_token"
}
```

### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

## Servers

### Create Server
```http
POST /api/servers
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "My Server",
  "icon": "data:image/png;base64,..." // optional
}
```

### Get User's Servers
```http
GET /api/servers
Authorization: Bearer <token>
```

### Get Server by ID
```http
GET /api/servers/:id
Authorization: Bearer <token>
```

### Update Server
```http
PATCH /api/servers/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "icon": "data:image/png;base64,..."
}
```

### Delete Server
```http
DELETE /api/servers/:id
Authorization: Bearer <token>
```

### Create Invite
```http
POST /api/servers/:id/invites
Authorization: Bearer <token>
Content-Type: application/json

{
  "expiresAt": "2024-12-31T23:59:59Z", // optional
  "maxUses": 10 // optional
}
```

### Join Server
```http
POST /api/servers/join
Authorization: Bearer <token>
Content-Type: application/json

{
  "inviteCode": "abc123"
}
```

## Channels

### Create Channel
```http
POST /api/servers/:serverId/channels
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "general",
  "type": "TEXT", // or "VOICE"
  "position": 0
}
```

### Get Server Channels
```http
GET /api/servers/:serverId/channels
Authorization: Bearer <token>
```

### Update Channel
```http
PATCH /api/servers/channels/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "new-name",
  "position": 1
}
```

### Delete Channel
```http
DELETE /api/servers/channels/:id
Authorization: Bearer <token>
```

### Get Channel Commands
```http
GET /api/servers/channels/:channelId/commands
Authorization: Bearer <token>
```

## Messages

### Send Message
```http
POST /api/messages
Authorization: Bearer <token>
Content-Type: application/json

{
  "channelId": "uuid",
  "content": "Hello, world!",
  "encrypted": false // optional
}
```

### Get Channel Messages
```http
GET /api/messages/channels/:channelId?limit=50&before=messageId
Authorization: Bearer <token>
```

### Edit Message
```http
PATCH /api/messages/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Updated message"
}
```

### Delete Message
```http
DELETE /api/messages/:id
Authorization: Bearer <token>
```

### Add Reaction
```http
POST /api/messages/:messageId/reactions
Authorization: Bearer <token>
Content-Type: application/json

{
  "emoji": "👍"
}
```

### Remove Reaction
```http
DELETE /api/messages/:messageId/reactions/:emoji
Authorization: Bearer <token>
```

### Pin Message
```http
POST /api/messages/:id/pin
Authorization: Bearer <token>
```

### Unpin Message
```http
DELETE /api/messages/:id/unpin
Authorization: Bearer <token>
```

## Friends

### Send Friend Request
```http
POST /api/friends/requests
Authorization: Bearer <token>
Content-Type: application/json

{
  "friendId": "uuid"
}
```

### Get Pending Requests
```http
GET /api/friends/requests
Authorization: Bearer <token>
```

### Accept Friend Request
```http
POST /api/friends/requests/:id/accept
Authorization: Bearer <token>
```

### Decline Friend Request
```http
POST /api/friends/requests/:id/decline
Authorization: Bearer <token>
```

### Get Friends List
```http
GET /api/friends
Authorization: Bearer <token>
```

### Remove Friend
```http
DELETE /api/friends/:id
Authorization: Bearer <token>
```

### Block User
```http
POST /api/friends/block/:id
Authorization: Bearer <token>
```

### Unblock User
```http
DELETE /api/friends/block/:id
Authorization: Bearer <token>
```

## Notifications

### Get Notifications
```http
GET /api/notifications?limit=50&offset=0&unreadOnly=true
Authorization: Bearer <token>
```

### Get Unread Count
```http
GET /api/notifications/unread-count
Authorization: Bearer <token>
```

### Mark as Read
```http
PATCH /api/notifications/:id/read
Authorization: Bearer <token>
```

### Mark All as Read
```http
PATCH /api/notifications/read-all
Authorization: Bearer <token>
```

## File Upload

### Upload File
```http
POST /api/files/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <binary>
channelId: uuid
```

## Emojis & Stickers

### Upload Server Emoji
```http
POST /api/servers/:serverId/emojis
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <binary>
name: emoji_name
```

### Get Server Emojis
```http
GET /api/servers/:serverId/emojis
Authorization: Bearer <token>
```

### Delete Emoji
```http
DELETE /api/emojis/:id
Authorization: Bearer <token>
```

### Upload Sticker
```http
POST /api/servers/:serverId/stickers
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <binary>
name: sticker_name
description: optional description
```

## Search

### Search Messages
```http
GET /api/search/messages?q=search+term&serverId=uuid&channelId=uuid
Authorization: Bearer <token>
```

### Search Users
```http
GET /api/search/users?q=username
Authorization: Bearer <token>
```

## Admin (Requires Admin Role)

### Get System Stats
```http
GET /api/admin/stats
Authorization: Bearer <token>
```

### Get All Users
```http
GET /api/admin/users?page=1&limit=50&search=username
Authorization: Bearer <token>
```

### Delete User
```http
DELETE /api/admin/users/:id
Authorization: Bearer <token>
```

### Get All Servers
```http
GET /api/admin/servers?page=1&limit=50
Authorization: Bearer <token>
```

### Get Audit Logs
```http
GET /api/admin/audit-logs?page=1&limit=50&action=USER_BAN
Authorization: Bearer <token>
```

## WebSocket Events

Connect to WebSocket server:
```javascript
const socket = io('ws://localhost:3000', {
  auth: {
    token: 'your_jwt_token'
  }
});
```

### Client → Server Events

- `server:join` - Join a server room
- `server:leave` - Leave a server room
- `channel:join` - Join a channel room
- `channel:leave` - Leave a channel room
- `typing:start` - Start typing indicator
- `typing:stop` - Stop typing indicator
- `voice:join` - Join voice channel
- `voice:leave` - Leave voice channel
- `voice:offer` - Send WebRTC offer
- `voice:answer` - Send WebRTC answer
- `voice:ice-candidate` - Send ICE candidate

### Server → Client Events

- `message:new` - New message received
- `message:update` - Message edited
- `message:delete` - Message deleted
- `user:status` - User status changed
- `typing:start` - User started typing
- `typing:stop` - User stopped typing
- `friend:request` - Friend request received
- `friend:accepted` - Friend request accepted
- `voice:user-joined` - User joined voice channel
- `voice:user-left` - User left voice channel

## Rate Limits

- Authentication endpoints: 5 requests per 15 minutes
- API endpoints: 100 requests per minute
- Message sending: 5 messages per 5 seconds
- File uploads: 10 MB per file

## Error Responses

All errors follow this format:

```json
{
  "error": "Error message",
  "correlationId": "uuid"
}
```

Common HTTP status codes:
- `400` - Bad Request (validation error)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

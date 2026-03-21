# NEXUS API Specification - Phase 1 MVP

**Version**: 1.0  
**Base URL**: `http://localhost:3000/api`  
**Authentication**: Bearer JWT Token

---

## Authentication Endpoints

### POST /api/auth/register
Create a new user account.

**Request Body:**
```json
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
    "createdAt": "2026-03-21T10:00:00Z"
  },
  "accessToken": "jwt_token",
  "refreshToken": "jwt_token"
}
```

---

### POST /api/auth/login
Authenticate existing user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "username",
    "avatar": "url",
    "createdAt": "2026-03-21T10:00:00Z"
  },
  "accessToken": "jwt_token",
  "refreshToken": "jwt_token"
}
```

---

### GET /api/auth/me
Get current user profile.

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "username": "username",
  "avatar": "url",
  "status": "online",
  "createdAt": "2026-03-21T10:00:00Z",
  "updatedAt": "2026-03-21T10:00:00Z"
}
```

---

## User Profile Endpoints

### PATCH /api/users/:id
Update user profile.

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "username": "newusername",
  "status": "away"
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "username": "newusername",
  "avatar": "url",
  "status": "away",
  "updatedAt": "2026-03-21T10:00:00Z"
}
```

---

### POST /api/users/:id/avatar
Upload user avatar.

**Headers:** 
- `Authorization: Bearer {token}`
- `Content-Type: multipart/form-data`

**Request Body:**
```
avatar: File (max 5MB, jpg/png/gif)
```

**Response (200):**
```json
{
  "avatar": "https://cdn.nexus.com/avatars/uuid.jpg"
}
```

---

## Server Endpoints

### POST /api/servers
Create a new server.

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "name": "My Server",
  "icon": "data:image/png;base64,..."
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "name": "My Server",
  "icon": "url",
  "ownerId": "uuid",
  "createdAt": "2026-03-21T10:00:00Z",
  "updatedAt": "2026-03-21T10:00:00Z"
}
```

---

### GET /api/servers
List user's servers.

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
[
  {
    "id": "uuid",
    "name": "My Server",
    "icon": "url",
    "ownerId": "uuid",
    "memberCount": 5,
    "unreadCount": 3
  }
]
```

---

### GET /api/servers/:id
Get server details.

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
{
  "id": "uuid",
  "name": "My Server",
  "icon": "url",
  "ownerId": "uuid",
  "createdAt": "2026-03-21T10:00:00Z",
  "channels": [...],
  "members": [...],
  "roles": [...]
}
```

---

### PATCH /api/servers/:id
Update server.

**Headers:** `Authorization: Bearer {token}`

**Permissions:** MANAGE_SERVER

**Request Body:**
```json
{
  "name": "Updated Server Name",
  "icon": "data:image/png;base64,..."
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "name": "Updated Server Name",
  "icon": "url",
  "updatedAt": "2026-03-21T10:00:00Z"
}
```

---

### DELETE /api/servers/:id
Delete server.

**Headers:** `Authorization: Bearer {token}`

**Permissions:** Owner only

**Response (204):** No content

---

## Server Membership Endpoints

### GET /api/servers/:id/members
List server members.

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
[
  {
    "id": "uuid",
    "userId": "uuid",
    "username": "username",
    "avatar": "url",
    "role": "ADMIN",
    "status": "online",
    "joinedAt": "2026-03-21T10:00:00Z"
  }
]
```

---

### POST /api/servers/:id/members
Join server via invite.

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "inviteCode": "abc123"
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "serverId": "uuid",
  "userId": "uuid",
  "role": "MEMBER",
  "joinedAt": "2026-03-21T10:00:00Z"
}
```

---

### DELETE /api/servers/:serverId/members/:userId
Remove member from server.

**Headers:** `Authorization: Bearer {token}`

**Permissions:** KICK_MEMBERS or self

**Response (204):** No content

---

### PATCH /api/servers/:serverId/members/:userId
Update member role.

**Headers:** `Authorization: Bearer {token}`

**Permissions:** MANAGE_ROLES

**Request Body:**
```json
{
  "role": "ADMIN"
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "role": "ADMIN",
  "updatedAt": "2026-03-21T10:00:00Z"
}
```

---

## Channel Endpoints

### GET /api/servers/:serverId/channels
List server channels.

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
[
  {
    "id": "uuid",
    "serverId": "uuid",
    "name": "general",
    "type": "TEXT",
    "position": 0,
    "categoryId": null
  }
]
```

---

### POST /api/servers/:serverId/channels
Create channel.

**Headers:** `Authorization: Bearer {token}`

**Permissions:** MANAGE_CHANNELS

**Request Body:**
```json
{
  "name": "new-channel",
  "type": "TEXT",
  "categoryId": "uuid"
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "serverId": "uuid",
  "name": "new-channel",
  "type": "TEXT",
  "position": 1,
  "categoryId": "uuid",
  "createdAt": "2026-03-21T10:00:00Z"
}
```

---

### PATCH /api/channels/:id
Update channel.

**Headers:** `Authorization: Bearer {token}`

**Permissions:** MANAGE_CHANNELS

**Request Body:**
```json
{
  "name": "updated-channel",
  "position": 2
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "name": "updated-channel",
  "position": 2,
  "updatedAt": "2026-03-21T10:00:00Z"
}
```

---

### DELETE /api/channels/:id
Delete channel.

**Headers:** `Authorization: Bearer {token}`

**Permissions:** MANAGE_CHANNELS

**Response (204):** No content

---

## Message Endpoints

### GET /api/channels/:id/messages
Get channel message history.

**Headers:** `Authorization: Bearer {token}`

**Query Parameters:**
- `limit`: Number of messages (default: 50, max: 100)
- `before`: Message ID for pagination

**Response (200):**
```json
{
  "messages": [
    {
      "id": "uuid",
      "channelId": "uuid",
      "userId": "uuid",
      "username": "username",
      "avatar": "url",
      "content": "Hello world!",
      "editedAt": null,
      "createdAt": "2026-03-21T10:00:00Z"
    }
  ],
  "hasMore": true
}
```

---

### POST /api/channels/:id/messages
Send message (HTTP fallback).

**Headers:** `Authorization: Bearer {token}`

**Permissions:** SEND_MESSAGES

**Request Body:**
```json
{
  "content": "Hello world!"
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "channelId": "uuid",
  "userId": "uuid",
  "content": "Hello world!",
  "createdAt": "2026-03-21T10:00:00Z"
}
```

---

### PATCH /api/messages/:id
Edit message.

**Headers:** `Authorization: Bearer {token}`

**Permissions:** Own message or MANAGE_MESSAGES

**Request Body:**
```json
{
  "content": "Updated message"
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "content": "Updated message",
  "editedAt": "2026-03-21T10:00:00Z"
}
```

---

### DELETE /api/messages/:id
Delete message.

**Headers:** `Authorization: Bearer {token}`

**Permissions:** Own message or MANAGE_MESSAGES

**Response (204):** No content

---

## Direct Message Endpoints

### GET /api/dm
List user's DM channels.

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
[
  {
    "id": "uuid",
    "participants": [
      {
        "id": "uuid",
        "username": "username",
        "avatar": "url",
        "status": "online"
      }
    ],
    "lastMessage": {
      "content": "Hey!",
      "createdAt": "2026-03-21T10:00:00Z"
    },
    "unreadCount": 2
  }
]
```

---

### POST /api/dm
Create or get DM channel.

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "userId": "uuid"
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "participants": [...]
}
```

---

### GET /api/dm/:id/messages
Get DM message history.

**Headers:** `Authorization: Bearer {token}`

**Query Parameters:**
- `limit`: Number of messages (default: 50, max: 100)
- `before`: Message ID for pagination

**Response (200):**
```json
{
  "messages": [...],
  "hasMore": true
}
```

---

### POST /api/dm/:id/messages
Send DM.

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "content": "Hello!"
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "dmChannelId": "uuid",
  "userId": "uuid",
  "content": "Hello!",
  "createdAt": "2026-03-21T10:00:00Z"
}
```

---

## Role Endpoints

### GET /api/servers/:serverId/roles
List server roles.

**Headers:** `Authorization: Bearer {token}`

**Response (200):**
```json
[
  {
    "id": "uuid",
    "serverId": "uuid",
    "name": "Admin",
    "permissions": 127,
    "color": "#7C3AED",
    "position": 1
  }
]
```

---

### POST /api/servers/:serverId/roles
Create role.

**Headers:** `Authorization: Bearer {token}`

**Permissions:** MANAGE_ROLES

**Request Body:**
```json
{
  "name": "Moderator",
  "permissions": 96,
  "color": "#10B981"
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "serverId": "uuid",
  "name": "Moderator",
  "permissions": 96,
  "color": "#10B981",
  "position": 2
}
```

---

### PATCH /api/roles/:id
Update role.

**Headers:** `Authorization: Bearer {token}`

**Permissions:** MANAGE_ROLES

**Request Body:**
```json
{
  "name": "Senior Moderator",
  "permissions": 112,
  "color": "#3B82F6"
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "name": "Senior Moderator",
  "permissions": 112,
  "color": "#3B82F6"
}
```

---

### DELETE /api/roles/:id
Delete role.

**Headers:** `Authorization: Bearer {token}`

**Permissions:** MANAGE_ROLES

**Response (204):** No content

---

## Invite Endpoints

### POST /api/servers/:serverId/invites
Create server invite.

**Headers:** `Authorization: Bearer {token}`

**Request Body:**
```json
{
  "expiresAt": "2026-03-28T10:00:00Z",
  "maxUses": 10
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "code": "abc123xyz",
  "serverId": "uuid",
  "creatorId": "uuid",
  "expiresAt": "2026-03-28T10:00:00Z",
  "maxUses": 10,
  "uses": 0,
  "createdAt": "2026-03-21T10:00:00Z"
}
```

---

### GET /api/invites/:code
Get invite details.

**Response (200):**
```json
{
  "code": "abc123xyz",
  "server": {
    "id": "uuid",
    "name": "My Server",
    "icon": "url",
    "memberCount": 42
  },
  "inviter": {
    "username": "username",
    "avatar": "url"
  },
  "expiresAt": "2026-03-28T10:00:00Z"
}
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Validation error message"
}
```

### 401 Unauthorized
```json
{
  "error": "Invalid or expired token"
}
```

### 403 Forbidden
```json
{
  "error": "Insufficient permissions"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 429 Too Many Requests
```json
{
  "error": "Rate limit exceeded",
  "retryAfter": 60
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

---

## Rate Limits

- **Authentication**: 5 requests per minute per IP
- **Message sending**: 5 messages per second per user
- **Server creation**: 10 servers per day per user
- **Channel creation**: 50 channels per server
- **Avatar upload**: 5 uploads per hour per user
- **API calls (general)**: 100 requests per minute per user

---

## Permission Bit Flags

```
MANAGE_SERVER    = 0x1   (1)
MANAGE_CHANNELS  = 0x2   (2)
MANAGE_ROLES     = 0x4   (4)
KICK_MEMBERS     = 0x8   (8)
BAN_MEMBERS      = 0x10  (16)
SEND_MESSAGES    = 0x20  (32)
MANAGE_MESSAGES  = 0x40  (64)
```

**Example**: Admin role with all permissions = 127 (0x7F)

---

**Document Version**: 1.0  
**Last Updated**: 2026-03-21

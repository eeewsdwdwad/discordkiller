# Webhooks System Implementation

## Overview
Complete webhooks system for NEXUS channels with authentication, rate limiting, logging, and retry logic.

## Backend Features

### Webhook Management
- **Create Webhook**: POST `/api/webhooks`
  - Requires: serverId, channelId, name
  - Optional: avatar
  - Generates secure token automatically

- **Get Webhook**: GET `/api/webhooks/:id`
  - Returns webhook details including token

- **Get Server Webhooks**: GET `/api/servers/:serverId/webhooks`
  - Lists all webhooks for a server

- **Update Webhook**: PATCH `/api/webhooks/:id`
  - Update name, avatar, or channel

- **Delete Webhook**: DELETE `/api/webhooks/:id`
  - Removes webhook and all logs

### Webhook Execution
- **Execute Webhook**: POST `/api/webhooks/:id/:token`
  - No authentication required (uses token)
  - Rate limited: 5 requests/second per webhook
  - Supports:
    - Text content
    - Embeds
    - Custom username override
    - Custom avatar override
  - Automatic retry logic (up to 3 retries with exponential backoff)
  - Logs all executions

### Webhook Logs
- **Get Logs**: GET `/api/webhooks/:id/logs`
  - Returns execution history
  - Includes status codes, content, errors, and retry counts
  - Paginated (limit/offset)

## Frontend Features

### WebhooksPage Component
Located at: `./packages/frontend/src/pages/server/WebhooksPage.tsx`

Features:
- List all webhooks for a server
- Create new webhooks with channel selection
- Copy webhook URL to clipboard
- Test webhook (sends test message)
- View execution logs
- Delete webhooks with confirmation

## Database Schema

### Webhook Model
```prisma
model Webhook {
  id        String   @id @default(uuid())
  serverId  String
  channelId String
  name      String
  token     String   @unique
  avatar    String?
  createdAt DateTime @default(now())

  server  Server
  channel Channel
  logs    WebhookLog[]
}
```

### WebhookLog Model
```prisma
model WebhookLog {
  id         String   @id @default(uuid())
  webhookId  String
  statusCode Int
  content    String?
  error      String?
  retries    Int      @default(0)
  createdAt  DateTime @default(now())

  webhook Webhook
}
```

## Security

- Webhook tokens are 32-byte cryptographically secure random strings
- Rate limiting: 5 requests/second per webhook
- Authentication required for management operations
- Token-based authentication for webhook execution
- Automatic logging of all webhook activity

## Usage Example

### Creating a Webhook
```bash
curl -X POST http://localhost:3000/api/webhooks \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "serverId": "server-id",
    "channelId": "channel-id",
    "name": "My Webhook",
    "avatar": "https://example.com/avatar.png"
  }'
```

### Executing a Webhook
```bash
curl -X POST http://localhost:3000/api/webhooks/WEBHOOK_ID/WEBHOOK_TOKEN \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Hello from webhook!",
    "username": "Custom Bot Name",
    "avatar_url": "https://example.com/bot-avatar.png"
  }'
```

### With Embeds
```bash
curl -X POST http://localhost:3000/api/webhooks/WEBHOOK_ID/WEBHOOK_TOKEN \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Check out this embed!",
    "embeds": [{
      "title": "Embed Title",
      "description": "Embed description",
      "color": 5814783,
      "fields": [
        {"name": "Field 1", "value": "Value 1", "inline": true}
      ]
    }]
  }'
```

## Testing

1. Create a webhook through the UI or API
2. Copy the webhook URL
3. Use the test button in the UI or send a POST request
4. Check the logs to verify execution
5. Test rate limiting by sending multiple requests quickly

## Implementation Complete

All webhook features have been implemented:
- ✅ Webhook CRUD operations
- ✅ Webhook execution with rate limiting
- ✅ Webhook logging system
- ✅ Retry logic with exponential backoff
- ✅ Frontend management UI
- ✅ Database migrations
- ✅ Route registration
- ✅ Authentication and authorization

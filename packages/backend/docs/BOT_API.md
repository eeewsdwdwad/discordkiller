# NEXUS Bot API v1 Documentation

## Overview

The NEXUS Bot API allows you to create bots that can interact with servers, channels, and users. Bots can send messages, respond to commands, and receive real-time events via WebSocket.

## Getting Started

### 1. Create a Bot

Visit the Developer Portal at `/developer` and create a new bot. You'll receive a bot token - save it securely as it will only be shown once.

### 2. Bot Authentication

All Bot API requests require authentication using your bot token in the Authorization header:

```
Authorization: Bot.your_bot_token_here
```

### 3. Install Your Bot

To use your bot in a server, you need to install it. Currently, this requires database access. In production, you would implement an OAuth2 flow.

## REST API Endpoints

### Send Message

Send a message to a channel as your bot.

```http
POST /api/v1/channels/:channelId/messages
Authorization: Bot.your_token
Content-Type: application/json

{
  "content": "Hello, world!",
  "embeds": [
    {
      "title": "Embed Title",
      "description": "Embed description",
      "color": "#5865F2"
    }
  ]
}
```

### Get Guild Information

Get information about a guild/server where your bot is installed.

```http
GET /api/v1/guilds/:guildId
Authorization: Bot.your_token
```

Response:
```json
{
  "id": "guild-id",
  "name": "Server Name",
  "icon": "icon-url",
  "ownerId": "owner-id",
  "channels": [...],
  "roles": [...],
  "memberCount": 42
}
```

### Get Channel Information

Get information about a specific channel.

```http
GET /api/v1/channels/:channelId
Authorization: Bot.your_token
```

### Interaction Callback

Respond to an interaction (slash command, button click, etc.).

```http
POST /api/v1/interactions/:interactionId/callback
Authorization: Bot.your_token
Content-Type: application/json

{
  "type": 4,
  "data": {
    "content": "Response message"
  }
}
```

## WebSocket Gateway

Connect to the Bot Gateway to receive real-time events.

### Connection

```javascript
const WebSocket = require('ws');

const ws = new WebSocket('ws://localhost:3000/bot-gateway', {
  headers: {
    'Authorization': 'Bot.your_token'
  }
});

ws.on('open', () => {
  console.log('Connected to Bot Gateway');
});

ws.on('message', (data) => {
  const event = JSON.parse(data);
  console.log('Received event:', event);
});
```

### Events

#### READY
Sent when the bot successfully connects.

```json
{
  "bot": {
    "id": "bot-id",
    "name": "Bot Name"
  },
  "guilds": [
    { "id": "guild-id-1" },
    { "id": "guild-id-2" }
  ]
}
```

#### MESSAGE_CREATE
Sent when a message is created in a channel your bot has access to.

```json
{
  "id": "message-id",
  "channelId": "channel-id",
  "content": "Message content",
  "author": {
    "id": "user-id",
    "username": "username"
  },
  "createdAt": "2026-03-21T12:00:00Z"
}
```

#### MESSAGE_UPDATE
Sent when a message is edited.

#### MESSAGE_DELETE
Sent when a message is deleted.

#### GUILD_CREATE
Sent when your bot is added to a new guild.

#### CHANNEL_CREATE
Sent when a channel is created in a guild your bot is in.

## Slash Commands

### Register Commands

Register slash commands for your bot via the Developer Portal or API:

```http
POST /api/bots/:botId/commands
Authorization: Bearer your_user_token
Content-Type: application/json

{
  "commands": [
    {
      "name": "ping",
      "description": "Replies with pong"
    },
    {
      "name": "hello",
      "description": "Says hello",
      "options": [
        {
          "name": "user",
          "description": "User to greet",
          "type": 6,
          "required": false
        }
      ]
    }
  ]
}
```

### Command Option Types

- 1: SUB_COMMAND
- 2: SUB_COMMAND_GROUP
- 3: STRING
- 4: INTEGER
- 5: BOOLEAN
- 6: USER
- 7: CHANNEL
- 8: ROLE

## Webhooks

Webhooks allow external services to send messages to channels.

### Create Webhook

```http
POST /api/webhooks
Authorization: Bearer your_user_token
Content-Type: application/json

{
  "serverId": "server-id",
  "channelId": "channel-id",
  "name": "My Webhook"
}
```

### Execute Webhook

```http
POST /api/webhooks/:webhookId/:webhookToken
Content-Type: application/json

{
  "content": "Message from webhook",
  "username": "Custom Name",
  "avatar_url": "https://example.com/avatar.png"
}
```

## Rate Limits

- Bot API: 50 requests per minute per bot
- Webhooks: 30 requests per minute per webhook
- WebSocket: Heartbeat every 30 seconds

## Example Bot (Node.js)

```javascript
const WebSocket = require('ws');
const fetch = require('node-fetch');

const BOT_TOKEN = 'Bot.your_token_here';
const API_BASE = 'http://localhost:3000/api/v1';

// Connect to gateway
const ws = new WebSocket('ws://localhost:3000/bot-gateway', {
  headers: { 'Authorization': BOT_TOKEN }
});

ws.on('open', () => {
  console.log('Bot connected!');

  // Send heartbeat every 30 seconds
  setInterval(() => {
    ws.send(JSON.stringify({ op: 'heartbeat' }));
  }, 30000);
});

ws.on('message', async (data) => {
  const event = JSON.parse(data);

  if (event.type === 'MESSAGE_CREATE') {
    const message = event.data;

    // Respond to !ping command
    if (message.content === '!ping') {
      await fetch(`${API_BASE}/channels/${message.channelId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': BOT_TOKEN,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          content: 'Pong! 🏓'
        })
      });
    }
  }
});

ws.on('error', (error) => {
  console.error('WebSocket error:', error);
});
```

## Best Practices

1. **Store your token securely** - Never commit tokens to version control
2. **Handle rate limits** - Implement exponential backoff for rate limit errors
3. **Validate permissions** - Check if your bot has permission before performing actions
4. **Handle errors gracefully** - Always handle API errors and WebSocket disconnections
5. **Use heartbeats** - Send regular heartbeats to maintain WebSocket connection
6. **Cache data** - Cache guild/channel data to reduce API calls

## Support

For issues or questions, please open an issue on GitHub or contact support.

# NEXUS API Documentation

This directory contains the OpenAPI/Swagger documentation for the NEXUS API.

## Accessing the Documentation

Once the server is running, you can access the interactive API documentation at:

**Development:** http://localhost:3000/api-docs

**Production:** https://api.nexus.com/api-docs

## Documentation Structure

- `swagger.config.ts` - Main Swagger/OpenAPI configuration
- `schemas.ts` - Reusable schema definitions for common data models
- `websocket.docs.ts` - WebSocket event documentation

## Route Documentation

API endpoints are documented using JSDoc comments with Swagger annotations directly in the route files:

- `/modules/auth/auth.routes.ts` - Authentication endpoints
- `/modules/users/users.routes.ts` - User management
- `/modules/servers/servers.routes.ts` - Server operations
- `/modules/channels/channels.routes.ts` - Channel management
- `/modules/messages/messages.routes.ts` - Messaging
- And more...

## Authentication

Most endpoints require authentication using JWT Bearer tokens:

```bash
Authorization: Bearer <your-jwt-token>
```

To authenticate in Swagger UI:
1. Click the "Authorize" button at the top
2. Enter your JWT token in the format: `Bearer <token>`
3. Click "Authorize"

## Example Usage

### Register a new user
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

### Send a message (authenticated)
```bash
curl -X POST http://localhost:3000/api/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{
    "channelId": "channel-uuid",
    "content": "Hello, world!"
  }'
```

## WebSocket Connection

For real-time features, connect to the WebSocket server:

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3000', {
  auth: {
    token: 'your-jwt-token'
  }
});

// Listen for messages
socket.on('message_create', (message) => {
  console.log('New message:', message);
});

// Join a channel
socket.emit('join_channel', { channelId: 'channel-uuid' });
```

## Updating Documentation

When adding new endpoints:

1. Add JSDoc comments with `@swagger` annotations to your route file
2. Follow the existing pattern for consistency
3. Include request/response examples
4. Document all parameters and response codes
5. The documentation will automatically update on server restart

Example:
```typescript
/**
 * @swagger
 * /api/your-endpoint:
 *   post:
 *     summary: Brief description
 *     tags: [YourTag]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               field:
 *                 type: string
 *     responses:
 *       200:
 *         description: Success response
 */
router.post('/your-endpoint', authenticate, yourController);
```

## Tags

Endpoints are organized by the following tags:
- Authentication
- 2FA
- Users
- Servers
- Channels
- Messages
- Reactions
- Threads
- Forums
- Friends
- Notifications
- Voice
- Files
- Automod
- Encryption
- Discovery
- Subscriptions
- WebSocket

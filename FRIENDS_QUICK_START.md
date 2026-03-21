# Friends System - Quick Start Guide

## Accessing the Friends Page

Navigate to `/friends` in your browser after logging in.

## API Usage Examples

### Backend (Controller Functions)

```typescript
// Send friend request
POST /api/friends/requests
Body: { friendId: "user-uuid" }

// Get pending requests
GET /api/friends/requests

// Accept request
POST /api/friends/requests/:requestId/accept

// Decline request
POST /api/friends/requests/:requestId/decline

// Get all friends
GET /api/friends

// Get online friends only
GET /api/friends/online

// Remove friend
DELETE /api/friends/:friendshipId

// Get friend suggestions
GET /api/friends/suggestions

// Block user
POST /api/friends/block/:userId

// Unblock user
DELETE /api/friends/block/:userId

// Get blocked users
GET /api/friends/blocked
```

### Frontend (React Components)

```typescript
import { sendFriendRequest, getFriends } from '../lib/friends-api';

// Send friend request
await sendFriendRequest(userId);

// Get friends list
const friends = await getFriends();

// Block user
await blockUser(userId);
```

### Socket.IO Events

```typescript
// Listen for friend requests
socket.on('friend:request', (data) => {
  console.log('New friend request:', data);
  // data: { id, user: { id, username, avatar, status }, createdAt }
});

// Listen for accepted requests
socket.on('friend:accepted', (data) => {
  console.log('Friend request accepted:', data);
  // data: { id, friend: { id, username, avatar, status } }
});

// Listen for removed friends
socket.on('friend:removed', (data) => {
  console.log('Friend removed:', data);
  // data: { friendshipId }
});
```

## Testing Flow

1. **Register two users:**
   - User A: test1@example.com
   - User B: test2@example.com

2. **Send friend request (User A):**
   ```bash
   curl -X POST http://localhost:3000/api/friends/requests \
     -H "Authorization: Bearer <user-a-token>" \
     -H "Content-Type: application/json" \
     -d '{"friendId": "<user-b-id>"}'
   ```

3. **Check pending requests (User B):**
   ```bash
   curl http://localhost:3000/api/friends/requests \
     -H "Authorization: Bearer <user-b-token>"
   ```

4. **Accept request (User B):**
   ```bash
   curl -X POST http://localhost:3000/api/friends/requests/<request-id>/accept \
     -H "Authorization: Bearer <user-b-token>"
   ```

5. **View friends list (both users):**
   ```bash
   curl http://localhost:3000/api/friends \
     -H "Authorization: Bearer <token>"
   ```

## UI Components

### FriendsPage Tabs

- **All Friends**: Shows all accepted friendships
- **Online**: Shows only friends with status ONLINE, IDLE, or DND
- **Pending**: Shows incoming friend requests
- **Suggestions**: Shows users from mutual servers
- **Blocked**: Shows blocked users

### FriendCard Actions

- **Pending Request**: Accept / Decline buttons
- **Friend**: Remove / Block buttons
- **Suggestion**: Add Friend button
- **Blocked**: Unblock button

## Blocking Behavior

When User A blocks User B:
- Existing friendship is automatically removed
- User B cannot send friend requests to User A
- User B cannot see User A's online status
- Messages from User B are hidden from User A (in server context)
- User B cannot join voice channels with User A (to be enforced)

## Database Queries

### Check if users are friends
```typescript
const friendship = await prisma.friendship.findFirst({
  where: {
    OR: [
      { userId: userA, friendId: userB, status: 'ACCEPTED' },
      { userId: userB, friendId: userA, status: 'ACCEPTED' }
    ]
  }
});
```

### Check if user is blocked
```typescript
const block = await prisma.block.findFirst({
  where: {
    OR: [
      { userId: userA, blockedId: userB },
      { userId: userB, blockedId: userA }
    ]
  }
});
```

### Get mutual servers
```typescript
const mutualServers = await prisma.serverMember.findMany({
  where: {
    serverId: { in: userAServerIds },
    userId: userB
  }
});
```

## Troubleshooting

### Friend request not appearing
- Check Socket.IO connection
- Verify user is in `user:${userId}` room
- Check browser console for socket events

### Cannot send friend request
- Verify users are not already friends
- Check if either user has blocked the other
- Ensure friendId is valid

### Online status not updating
- Check Socket.IO connection
- Verify user status is being updated on connect/disconnect
- Check `user:status` event is being emitted

## Performance Tips

- Friend suggestions are limited to 10 users
- Use indexes on `userId` and `status` for fast queries
- Socket.IO rooms prevent broadcasting to all users
- Pagination can be added for large friend lists

## Security Notes

- All endpoints require authentication
- Users can only manage their own friendships
- Block checks prevent unauthorized interactions
- Cascade deletes maintain data integrity

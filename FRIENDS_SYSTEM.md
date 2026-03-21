# Friends and Blocking System

## Overview
Complete friends and blocking system for NEXUS with real-time updates via Socket.IO.

## Features Implemented

### Backend
- **Friend Requests**: Send, accept, decline friend requests
- **Friends Management**: View all friends, online friends, remove friends
- **Blocking System**: Block/unblock users with proper access restrictions
- **Friend Suggestions**: Based on mutual servers
- **Real-time Updates**: Socket.IO events for friend requests, acceptances, and removals

### Database Schema
- `Friendship` model with status (PENDING, ACCEPTED, DECLINED, BLOCKED)
- `Block` model for user blocking
- Proper indexes for performance
- Cascade deletes for data integrity

### API Endpoints
- `POST /api/friends/requests` - Send friend request
- `GET /api/friends/requests` - Get pending requests
- `POST /api/friends/requests/:id/accept` - Accept request
- `POST /api/friends/requests/:id/decline` - Decline request
- `GET /api/friends` - Get all friends
- `GET /api/friends/online` - Get online friends
- `DELETE /api/friends/:id` - Remove friend
- `GET /api/friends/suggestions` - Get friend suggestions
- `POST /api/friends/block/:id` - Block user
- `DELETE /api/friends/block/:id` - Unblock user
- `GET /api/friends/blocked` - Get blocked users

### Socket.IO Events
- `friend:request` - New friend request received
- `friend:accepted` - Friend request accepted
- `friend:removed` - Friend removed

### Frontend
- **FriendsPage**: Main page with tabs for All, Online, Pending, Suggestions, Blocked
- **FriendCard**: Reusable component for displaying users with actions
- **Real-time Updates**: Automatic refresh on socket events
- **Route**: `/friends` accessible to authenticated users

## Blocking Logic
When a user is blocked:
- Cannot send friend requests
- Cannot send messages (in server context, messages are hidden from blocked users)
- Cannot see user's online status
- Existing friendship is automatically removed
- Cannot join same voice channel (to be implemented)

## Usage

### Sending a Friend Request
```typescript
import { sendFriendRequest } from '../lib/friends-api';

await sendFriendRequest(userId);
```

### Blocking a User
```typescript
import { blockUser } from '../lib/friends-api';

await blockUser(userId);
```

### Listening to Friend Events
```typescript
socket.on('friend:request', (data) => {
  // Handle new friend request
});

socket.on('friend:accepted', (data) => {
  // Handle accepted friend request
});
```

## Testing
1. Register two users
2. Send friend request from User A to User B
3. User B should see pending request
4. Accept request - both users should see each other in friends list
5. Test blocking - blocked user should not be able to interact
6. Test friend suggestions based on mutual servers

## Future Enhancements
- Direct messaging between friends
- Friend nicknames
- Friend groups/categories
- Voice channel blocking enforcement
- Friend activity feed

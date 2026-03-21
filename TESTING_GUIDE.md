# Friends System - Testing Guide

## Manual Testing Steps

### 1. Setup Test Environment

Start the backend and frontend servers:
```bash
# Terminal 1 - Backend
cd packages/backend
npm run dev

# Terminal 2 - Frontend
cd packages/frontend
npm run dev
```

### 2. Create Test Users

Register two test accounts:
- User A: `testa@example.com` / `password123`
- User B: `testb@example.com` / `password123`

### 3. Test Friend Request Flow

**As User A:**
1. Navigate to `/friends`
2. Go to "Suggestions" tab
3. Find User B (if in mutual servers) or use direct user search
4. Click "Add Friend" button
5. Verify success message

**As User B:**
1. Navigate to `/friends`
2. Go to "Pending" tab
3. Verify User A's friend request appears
4. Check that badge shows "1" on Pending tab
5. Click "Accept" button
6. Verify request disappears from Pending

**Both Users:**
1. Go to "All Friends" tab
2. Verify each user sees the other in their friends list
3. Check online status indicator (green dot if online)

### 4. Test Online Friends

**As User A:**
1. Navigate to `/friends`
2. Go to "Online" tab
3. Verify User B appears (if online)
4. Have User B log out
5. Refresh and verify User B no longer appears in Online tab
6. Verify User B still appears in "All Friends" tab

### 5. Test Friend Removal

**As User A:**
1. Navigate to `/friends`
2. Find User B in "All Friends" tab
3. Click "Remove" button
4. Confirm removal
5. Verify User B disappears from friends list

**As User B:**
1. Refresh `/friends` page
2. Verify User A no longer appears in friends list

### 6. Test Blocking

**As User A:**
1. Send friend request to User B again
2. Have User B accept it
3. Click "Block" button on User B's friend card
4. Verify User B disappears from friends list
5. Go to "Blocked" tab
6. Verify User B appears in blocked list

**As User B:**
1. Try to send friend request to User A
2. Verify error message: "Cannot send friend request"
3. Verify User A no longer appears in friends list

### 7. Test Unblocking

**As User A:**
1. Navigate to "Blocked" tab
2. Find User B
3. Click "Unblock" button
4. Verify User B disappears from blocked list

**As User B:**
1. Try sending friend request to User A again
2. Verify request can now be sent successfully

### 8. Test Real-time Updates

**Setup:**
- Open User A in one browser
- Open User B in another browser (or incognito)
- Both navigate to `/friends`

**Test:**
1. User A sends friend request to User B
2. Verify User B sees notification immediately (no refresh needed)
3. User B accepts request
4. Verify User A sees User B in friends list immediately
5. User A removes User B
6. Verify User B's friends list updates immediately

### 9. Test Friend Suggestions

**Setup:**
- Create a test server
- Add both User A and User B to the server

**Test:**
1. Create User C and add to the same server
2. As User A, navigate to "Suggestions" tab
3. Verify User C appears with "1 mutual server" label
4. Click "Add Friend" on User C
5. Verify User C moves to Pending (for User C) or Friends (after acceptance)

## API Testing with cURL

### Send Friend Request
```bash
curl -X POST http://localhost:3000/api/friends/requests \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"friendId": "USER_B_ID"}'
```

### Get Pending Requests
```bash
curl http://localhost:3000/api/friends/requests \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Accept Friend Request
```bash
curl -X POST http://localhost:3000/api/friends/requests/REQUEST_ID/accept \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Friends List
```bash
curl http://localhost:3000/api/friends \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Block User
```bash
curl -X POST http://localhost:3000/api/friends/block/USER_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Blocked Users
```bash
curl http://localhost:3000/api/friends/blocked \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Automated Testing

Run the integration tests:
```bash
cd packages/backend
npm test -- friends.test.ts
```

## Expected Behaviors

### Friend Request States
- **PENDING**: Request sent, awaiting response
- **ACCEPTED**: Both users are friends
- **DECLINED**: Request was declined (deleted from DB)
- **BLOCKED**: User is blocked (handled by Block model)

### Blocking Rules
- Blocked users cannot send friend requests
- Existing friendship is removed when blocking
- Blocked users cannot see each other's online status
- Messages from blocked users are hidden (server context)

### Real-time Events
- `friend:request`: Emitted to recipient when request is sent
- `friend:accepted`: Emitted to both users when request is accepted
- `friend:removed`: Emitted to other user when friendship is removed

## Troubleshooting

### Friend request not appearing
- Check browser console for Socket.IO errors
- Verify WebSocket connection is established
- Check that user is authenticated
- Verify backend is emitting events correctly

### Cannot send friend request
- Check if users are already friends
- Verify neither user has blocked the other
- Ensure friendId is valid UUID
- Check authentication token is valid

### Online status not updating
- Verify Socket.IO connection
- Check user status in database
- Ensure `user:status` events are being emitted
- Refresh the page to force status update

### Friend suggestions not showing
- Verify users are in mutual servers
- Check that users are not already friends
- Ensure neither user has blocked the other
- Suggestions are limited to 10 users

## Performance Testing

Test with multiple users:
1. Create 50+ test users
2. Add them all to a server
3. Check friend suggestions load time
4. Send multiple friend requests simultaneously
5. Verify real-time updates work with many connections

## Security Testing

1. Try to accept someone else's friend request (should fail)
2. Try to remove someone else's friendship (should fail)
3. Try to access endpoints without authentication (should fail)
4. Try to send friend request to yourself (should fail)
5. Try SQL injection in friendId parameter (should be sanitized)

## Database Verification

Check database state:
```sql
-- View all friendships
SELECT * FROM friendships;

-- View all blocks
SELECT * FROM blocks;

-- Check friendship status
SELECT u1.username as user, u2.username as friend, f.status
FROM friendships f
JOIN users u1 ON f.user_id = u1.id
JOIN users u2 ON f.friend_id = u2.id;

-- Check blocks
SELECT u1.username as blocker, u2.username as blocked
FROM blocks b
JOIN users u1 ON b.user_id = u1.id
JOIN users u2 ON b.blocked_id = u2.id;
```

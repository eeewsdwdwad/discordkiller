# Rich Presence and Activity Status Implementation

## Overview
Complete Rich Presence system for NEXUS with activity tracking, Spotify integration, and real-time updates.

## Database Schema

### Activity Table
- Tracks user activities (gaming, music, custom status)
- Supports multiple activity types: PLAYING, STREAMING, LISTENING, WATCHING, CUSTOM, COMPETING
- Stores activity details, images, and timestamps

### Spotify Connection Table
- OAuth tokens for Spotify integration
- Automatic token refresh
- Secure credential storage

## Backend Implementation

### API Endpoints

**Activity Management:**
- `POST /api/activities` - Set current activity
- `DELETE /api/activities` - Clear activity
- `GET /api/users/:userId/activity` - Get user's current activity
- `GET /api/activities/history` - Get activity history

**Spotify Integration:**
- `GET /api/activities/spotify/auth` - Get Spotify OAuth URL
- `GET /api/activities/spotify/callback` - OAuth callback handler
- `POST /api/activities/spotify/connect` - Save Spotify tokens
- `DELETE /api/activities/spotify/disconnect` - Disconnect Spotify
- `GET /api/activities/spotify/status` - Check connection status

### Real-time Updates
- Socket.IO event: `activity:update` broadcasts activity changes
- Automatic Spotify polling every 30 seconds
- Token refresh handling

### Spotify Service
- Background polling service for connected users
- Fetches currently playing track from Spotify API
- Automatically updates user activity
- Handles token expiration and refresh

## Frontend Components

### ActivityCard
- Displays activity with icon, name, details, and elapsed time
- Real-time elapsed time counter
- Support for activity images

### SetActivityModal
- Modal for manually setting custom activities
- Activity type selection
- Name, details, and state fields

### SpotifyConnection
- Spotify OAuth flow integration
- Connection status display
- Connect/disconnect functionality

### UserActivity
- Displays user's current activity
- Real-time updates via Socket.IO
- Used in profiles and member lists

### ActivityHistory
- Shows past activities
- Paginated list view

## Environment Variables Required

```env
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
BACKEND_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173
```

## Manual Migration

If Prisma migration fails due to schema issues, run the SQL file manually:

```bash
psql -U postgres -d nexus -f packages/backend/prisma/migrations/manual_add_activities.sql
```

## Usage

### Setting Custom Activity
```typescript
import { SetActivityModal } from '@/components/activity';

// Show modal
<SetActivityModal onClose={handleClose} onSuccess={handleSuccess} />
```

### Displaying User Activity
```typescript
import { UserActivity } from '@/components/activity';

// In user profile or member list
<UserActivity userId={user.id} />
```

### Spotify Integration
```typescript
import { SpotifyConnection } from '@/components/activity';

// In settings page
<SpotifyConnection onConnect={handleConnect} />
```

## Features

✅ Multiple activity types (gaming, music, watching, competing, custom)
✅ Rich presence with details and elapsed time
✅ Spotify OAuth integration
✅ Automatic Spotify track updates
✅ Real-time activity broadcasting
✅ Activity history tracking
✅ Token refresh handling
✅ Responsive UI components
✅ Socket.IO real-time updates

## Testing

1. **Manual Activity:**
   - Set custom activity via modal
   - Verify real-time broadcast to other users
   - Check elapsed time counter

2. **Spotify Integration:**
   - Connect Spotify account
   - Play music on Spotify
   - Verify activity updates within 30 seconds
   - Test disconnect functionality

3. **Activity Display:**
   - View activity in user profiles
   - Check member list activity indicators
   - Verify activity history

## Notes

- Spotify polling runs every 30 seconds to minimize API usage
- Activities are automatically cleared when user disconnects
- Only one activity per user at a time
- Activity images support both large and small icons
- Elapsed time updates every second for active activities

# Activities Module

Complete Rich Presence and Activity Status system for NEXUS.

## Features

- ✅ Multiple activity types (PLAYING, STREAMING, LISTENING, WATCHING, COMPETING, CUSTOM)
- ✅ Rich presence with details, state, and images
- ✅ Spotify OAuth integration with automatic updates
- ✅ Real-time activity broadcasting via Socket.IO
- ✅ Activity history tracking
- ✅ Elapsed time counter
- ✅ Activity indicators for user avatars
- ✅ Comprehensive API endpoints
- ✅ Frontend components and hooks

## Quick Start

### 1. Database Setup

Run the migration:

```bash
psql -U postgres -d nexus -f packages/backend/prisma/migrations/manual_add_activities.sql
```

### 2. Environment Variables

```env
SPOTIFY_CLIENT_ID=your_client_id
SPOTIFY_CLIENT_SECRET=your_client_secret
BACKEND_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173
```

### 3. Usage

```tsx
import { UserActivity, SetActivityModal, SpotifyConnection } from '@/components/activity';
import { useActivity } from '@/hooks/useActivity';

// Display user activity
<UserActivity userId={userId} />

// Set custom activity
<SetActivityModal onClose={...} onSuccess={...} />

// Connect Spotify
<SpotifyConnection onConnect={...} />

// Use activity hook
const { activity, loading } = useActivity(userId);
```

## API Endpoints

### Activity Management
- `POST /api/activities` - Set activity
- `DELETE /api/activities` - Clear activity
- `GET /api/users/:userId/activity` - Get user activity
- `GET /api/activities/history` - Get history

### Spotify Integration
- `GET /api/activities/spotify/auth` - Get OAuth URL
- `GET /api/activities/spotify/callback` - OAuth callback
- `POST /api/activities/spotify/connect` - Save tokens
- `DELETE /api/activities/spotify/disconnect` - Disconnect
- `GET /api/activities/spotify/status` - Check status

## Components

### ActivityCard
Displays activity with icon, name, details, and elapsed time.

### SetActivityModal
Modal for setting custom activities.

### SpotifyConnection
Spotify OAuth integration component.

### ActivityHistory
Shows past activities.

### UserActivity
Displays user's current activity with real-time updates.

### ActivityIndicator
Small indicator badge for user avatars.

## Hooks

### useActivity
React hook for managing activity state with real-time updates.

```tsx
const { activity, loading, refresh } = useActivity(userId);
```

## API Client

```tsx
import { activitiesApi } from '@/lib/activitiesApi';

// Set activity
await activitiesApi.setActivity({
  type: 'PLAYING',
  name: 'Minecraft',
  details: 'Building'
});

// Clear activity
await activitiesApi.clearActivity();

// Get user activity
const activity = await activitiesApi.getUserActivity(userId);

// Spotify
await activitiesApi.spotify.connect(token, refresh, expires);
```

## Testing

Run tests:

```bash
# Frontend
cd packages/frontend
npm test -- activity

# Backend
cd packages/backend
npm test -- activities

# API testing
bash /tmp/test_activities.sh
```

## Architecture

### Backend
- **Controller**: Handles HTTP requests
- **Service**: Spotify polling and token refresh
- **Routes**: API endpoint definitions
- **Socket.IO**: Real-time broadcasting

### Frontend
- **Components**: UI elements
- **Hooks**: State management
- **API Client**: Type-safe API calls
- **Socket Integration**: Real-time updates

## Spotify Integration

The Spotify service polls every 30 seconds for connected users:

1. Checks if token is expired
2. Refreshes token if needed
3. Fetches currently playing track
4. Updates activity in database
5. Broadcasts via Socket.IO

## Real-time Updates

Activities are broadcast to all connected clients:

```typescript
io.emit('activity:update', {
  userId: 'user-id',
  activity: { ... }
});
```

Clients listen for updates:

```typescript
socket.on('activity:update', (data) => {
  if (data.userId === targetUserId) {
    updateActivity(data.activity);
  }
});
```

## Security

- All endpoints require authentication
- Spotify tokens stored encrypted
- Token refresh handled automatically
- Rate limiting on API endpoints

## Performance

- Spotify polling: 30s interval
- Activity caching in Redis (optional)
- Efficient database queries with indexes
- Socket.IO for real-time updates

## Future Enhancements

- [ ] YouTube integration
- [ ] Twitch integration
- [ ] Game detection (Steam, Epic, etc.)
- [ ] Activity analytics
- [ ] Custom activity templates
- [ ] Activity sharing
- [ ] Activity notifications

# Rich Presence & Activity Status - Quick Start Guide

## Setup Instructions

### 1. Environment Variables

Add to your `.env` file:

```env
# Spotify Integration (Optional)
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret

# URLs
BACKEND_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173
```

### 2. Database Migration

Run the manual migration SQL:

```bash
psql -U postgres -d nexus -f packages/backend/prisma/migrations/manual_add_activities.sql
```

Or if using Prisma (after fixing schema issues):

```bash
cd packages/backend
npx prisma migrate dev --name add_activities
npx prisma generate
```

### 3. Get Spotify Credentials (Optional)

1. Go to https://developer.spotify.com/dashboard
2. Create a new app
3. Add redirect URI: `http://localhost:3000/api/activities/spotify/callback`
4. Copy Client ID and Client Secret to `.env`

### 4. Start Services

```bash
# Backend
cd packages/backend
npm run dev

# Frontend
cd packages/frontend
npm run dev
```

## Usage Examples

### Frontend - Display User Activity

```tsx
import { UserActivity } from '@/components/activity';

function UserProfile({ userId }) {
  return (
    <div>
      <h2>User Profile</h2>
      <UserActivity userId={userId} />
    </div>
  );
}
```

### Frontend - Set Custom Activity

```tsx
import { useState } from 'react';
import { SetActivityModal } from '@/components/activity';

function ActivityButton() {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <button onClick={() => setShowModal(true)}>
        Set Activity
      </button>

      {showModal && (
        <SetActivityModal
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            console.log('Activity set!');
            setShowModal(false);
          }}
        />
      )}
    </>
  );
}
```

### Frontend - Spotify Connection

```tsx
import { SpotifyConnection } from '@/components/activity';

function SettingsPage() {
  return (
    <div>
      <h2>Connections</h2>
      <SpotifyConnection
        onConnect={() => console.log('Spotify connected!')}
      />
    </div>
  );
}
```

### Backend - Manual Activity Update

```typescript
import { io } from './server';
import prisma from './config/database';

async function setUserActivity(userId: string) {
  const activity = await prisma.activity.create({
    data: {
      userId,
      type: 'PLAYING',
      name: 'Minecraft',
      details: 'Building a castle',
      startTime: new Date()
    }
  });

  // Broadcast to all connected clients
  io.emit('activity:update', {
    userId,
    activity
  });
}
```

## API Testing

Use the provided test script:

```bash
# Edit the script with your token
nano /tmp/test_activities.sh

# Run tests
bash /tmp/test_activities.sh
```

Or use curl directly:

```bash
# Set activity
curl -X POST http://localhost:3000/api/activities \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "PLAYING",
    "name": "Minecraft",
    "details": "Building a castle"
  }'

# Get activity
curl http://localhost:3000/api/users/USER_ID/activity \
  -H "Authorization: Bearer YOUR_TOKEN"

# Clear activity
curl -X DELETE http://localhost:3000/api/activities \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Activity Types

- **PLAYING**: Gaming activities
- **STREAMING**: Live streaming
- **LISTENING**: Music (Spotify auto-updates this)
- **WATCHING**: Videos, movies, shows
- **COMPETING**: Tournaments, competitions
- **CUSTOM**: Any custom status

## Real-time Updates

Activities are broadcast via Socket.IO:

```typescript
// Frontend - Listen for activity updates
import { useSocket } from '@/hooks/useSocket';

function ActivityListener() {
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;

    socket.on('activity:update', (data) => {
      console.log('Activity updated:', data);
      // Update UI
    });

    return () => {
      socket.off('activity:update');
    };
  }, [socket]);
}
```

## Troubleshooting

### Spotify not updating
- Check that SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET are set
- Verify redirect URI matches in Spotify dashboard
- Check backend logs for polling errors

### Activities not broadcasting
- Ensure Socket.IO is properly initialized
- Check that io instance is available in req.app.get('io')
- Verify client is connected to Socket.IO

### Database errors
- Run the manual migration SQL
- Check that Activity and SpotifyConnection tables exist
- Verify foreign key constraints

## Next Steps

1. Add activity to user profiles
2. Show activity in member lists
3. Add activity indicators to user avatars
4. Create activity feed/timeline
5. Add more integrations (YouTube, Twitch, etc.)

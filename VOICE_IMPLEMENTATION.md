# WebRTC Voice & Video Implementation

This document describes the WebRTC-based voice and video communication system implemented for NEXUS.

## Features

- ✅ Peer-to-peer voice communication
- ✅ Video streaming support (up to 1080p)
- ✅ Screen sharing capability
- ✅ Mute/unmute controls
- ✅ Deafen controls
- ✅ Voice activity detection
- ✅ Connection quality indicators
- ✅ Automatic reconnection handling
- ✅ Real-time voice state synchronization

## Architecture

### Backend Components

**Voice Controller** (`packages/backend/src/modules/voice/voice.controller.ts`)
- Manages voice session lifecycle
- Tracks active users in voice channels
- Validates channel access permissions

**Voice Routes** (`packages/backend/src/modules/voice/voice.routes.ts`)
- `GET /api/voice/channels/:channelId/sessions` - Get active voice sessions
- `POST /api/voice/channels/:channelId/join` - Join voice channel
- `POST /api/voice/channels/:channelId/leave` - Leave voice channel

**Socket.IO Signaling** (`packages/backend/src/config/socket.ts`)
- `voice:join` - User joins voice channel
- `voice:leave` - User leaves voice channel
- `voice:offer` - WebRTC offer exchange
- `voice:answer` - WebRTC answer exchange
- `voice:ice-candidate` - ICE candidate exchange
- `voice:mute` - Mute state change
- `voice:deafen` - Deafen state change
- `voice:video` - Video state change
- `voice:screen-share` - Screen share state change

### Frontend Components

**WebRTC Manager** (`packages/frontend/src/lib/webrtc.ts`)
- Manages peer connections
- Handles media streams
- Implements WebRTC signaling protocol
- Provides connection quality monitoring

**VoiceChannel Component** (`packages/frontend/src/components/VoiceChannel.tsx`)
- Main voice channel UI overlay
- Displays connection status
- Shows active users
- Integrates voice controls

**VoiceControls Component** (`packages/frontend/src/components/VoiceControls.tsx`)
- Mute/unmute button
- Deafen/undeafen button
- Video toggle
- Screen share toggle
- Disconnect button

**VoiceUserList Component** (`packages/frontend/src/components/VoiceUserList.tsx`)
- Displays users in voice channel
- Shows user states (muted, deafened, video, screen sharing)
- Visual speaking indicator

**Voice Store** (`packages/frontend/src/stores/voiceStore.ts`)
- Manages voice channel state
- Tracks active voice sessions
- Handles API calls for voice operations

## Usage

### Joining a Voice Channel

1. Click on a voice channel in the channel list
2. The system will request microphone permissions
3. Once granted, you'll be connected to the voice channel
4. A voice overlay appears at the bottom of the screen

### Voice Controls

- **Mute/Unmute**: Toggle your microphone on/off
- **Deafen**: Mute yourself and stop hearing others
- **Video**: Enable/disable your camera
- **Screen Share**: Share your screen with others
- **Disconnect**: Leave the voice channel

### Voice States

Users in voice channels can have the following states:
- **Speaking**: Green indicator when voice activity is detected
- **Muted**: Red microphone icon
- **Deafened**: Red headphones icon
- **Video Enabled**: Blue camera icon
- **Screen Sharing**: Green screen icon

## WebRTC Configuration

The implementation uses Google's public STUN servers for NAT traversal:
- `stun:stun.l.google.com:19302`
- `stun:stun1.l.google.com:19302`
- `stun:stun2.l.google.com:19302`

### Connection Flow

1. User joins voice channel via REST API
2. Socket.IO room is joined for signaling
3. WebRTC peer connections are established with other users
4. Media streams are exchanged
5. ICE candidates are gathered and exchanged
6. Connection state is monitored

## Database Schema

The `VoiceSession` model tracks voice channel participation:

```prisma
model VoiceSession {
  id        String    @id @default(uuid())
  channelId String    @map("channel_id")
  userId    String    @map("user_id")
  joinedAt  DateTime  @default(now()) @map("joined_at")
  leftAt    DateTime? @map("left_at")

  channel Channel @relation(fields: [channelId], references: [id], onDelete: Cascade)
  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("voice_sessions")
}
```

## Testing

Unit tests are provided for the voice controller:
- `packages/backend/src/__tests__/unit/voice.controller.test.ts`

Run tests with:
```bash
cd packages/backend
npm test
```

## Limitations & Future Improvements

### Current Limitations

1. **P2P Architecture**: Current implementation uses peer-to-peer connections
   - Works well for small groups (2-8 users)
   - Performance degrades with more users
   - Each user maintains N-1 connections

2. **No TURN Server**: Only STUN servers are configured
   - May not work behind restrictive firewalls
   - Some corporate networks may block WebRTC

3. **No Recording**: Voice/video sessions are not recorded

### Recommended Improvements for Production

1. **Implement SFU (Selective Forwarding Unit)**
   - Use mediasoup or Janus for better scalability
   - Reduces bandwidth and CPU usage
   - Supports 50+ users per channel

2. **Add TURN Server**
   - Deploy coturn or use a service like Twilio
   - Ensures connectivity in restrictive networks

3. **Voice Activity Detection**
   - Implement proper VAD algorithm
   - Show speaking indicators
   - Auto-adjust audio levels

4. **Quality Settings**
   - Allow users to select video quality
   - Implement adaptive bitrate
   - Add bandwidth monitoring

5. **Recording & Playback**
   - Record voice sessions
   - Store recordings in cloud storage
   - Provide playback interface

6. **Advanced Features**
   - Noise suppression
   - Echo cancellation
   - Background blur for video
   - Virtual backgrounds
   - Spatial audio

## Security Considerations

1. **Authentication**: All voice operations require authentication
2. **Authorization**: Users must be server members to join voice channels
3. **Encryption**: WebRTC uses DTLS-SRTP for media encryption
4. **Session Management**: Sessions are automatically closed on disconnect

## Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support (iOS 14.3+)
- Opera: Full support

## Troubleshooting

### No Audio/Video
- Check browser permissions
- Ensure microphone/camera is not in use by another app
- Try refreshing the page

### Poor Connection Quality
- Check network connection
- Close bandwidth-intensive applications
- Try disabling video to reduce bandwidth

### Cannot Connect
- Check firewall settings
- Ensure WebRTC is not blocked
- Try a different network

## API Reference

### REST Endpoints

#### Get Voice Sessions
```
GET /api/voice/channels/:channelId/sessions
Authorization: Bearer <token>

Response: 200 OK
[
  {
    "id": "session-id",
    "channelId": "channel-id",
    "userId": "user-id",
    "joinedAt": "2024-03-21T10:00:00Z",
    "user": {
      "id": "user-id",
      "username": "username",
      "avatar": "avatar-url",
      "status": "ONLINE"
    }
  }
]
```

#### Join Voice Channel
```
POST /api/voice/channels/:channelId/join
Authorization: Bearer <token>

Response: 201 Created
{
  "id": "session-id",
  "channelId": "channel-id",
  "userId": "user-id",
  "joinedAt": "2024-03-21T10:00:00Z",
  "user": { ... }
}
```

#### Leave Voice Channel
```
POST /api/voice/channels/:channelId/leave
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Left voice channel successfully"
}
```

### Socket.IO Events

#### Client → Server

- `voice:join` - Join voice channel
- `voice:leave` - Leave voice channel
- `voice:offer` - Send WebRTC offer
- `voice:answer` - Send WebRTC answer
- `voice:ice-candidate` - Send ICE candidate
- `voice:mute` - Update mute state
- `voice:deafen` - Update deafen state
- `voice:video` - Update video state
- `voice:screen-share` - Update screen share state

#### Server → Client

- `voice:user-joined` - User joined channel
- `voice:user-left` - User left channel
- `voice:offer` - Receive WebRTC offer
- `voice:answer` - Receive WebRTC answer
- `voice:ice-candidate` - Receive ICE candidate
- `voice:user-muted` - User mute state changed
- `voice:user-deafened` - User deafen state changed
- `voice:user-video` - User video state changed
- `voice:user-screen-share` - User screen share state changed

## License

This implementation is part of the NEXUS project.

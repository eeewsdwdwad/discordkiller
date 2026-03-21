# Video Embeds Implementation

## Overview
The video embeds system automatically detects and embeds video URLs from popular platforms in NEXUS messages.

## Supported Platforms
- **YouTube**: Full video and shorts support
- **Twitch**: Videos and clips
- **Vimeo**: All video types
- **Direct video files**: MP4, WebM, OGG, MOV

## Backend Implementation

### Video Metadata Service
Location: `packages/backend/src/modules/videos/video-metadata.service.ts`

**Features**:
- Automatic URL detection in message content
- Metadata extraction using oEmbed APIs (no API keys required)
- Redis caching (24-hour TTL)
- Fallback metadata for API failures

**Key Methods**:
```typescript
// Detect video URLs in text
VideoMetadataService.detectVideoUrls(content: string): string[]

// Extract metadata from URL
VideoMetadataService.extractMetadata(url: string): Promise<VideoMetadata | null>

// Process all video embeds in message
VideoMetadataService.processMessageEmbeds(content: string): Promise<VideoMetadata[]>
```

### API Endpoint
```
GET /api/videos/metadata?url=<video_url>
```

Returns video metadata including title, thumbnail, author, duration, and embed URL.

### Message Integration
When a message is created, the system:
1. Scans content for video URLs
2. Extracts metadata for each video
3. Stores metadata in message `embeds.videos` field
4. Caches metadata in Redis

## Frontend Implementation

### VideoEmbed Component
Location: `packages/frontend/src/components/VideoEmbed.tsx`

**Features**:
- Thumbnail preview with play button overlay
- Click-to-play inline video player
- Platform badges (YouTube, Twitch, Vimeo)
- Duration display
- Video metadata (title, author)
- External link to original platform
- Responsive design
- Dark mode support

**Props**:
```typescript
interface VideoEmbedProps {
  metadata: VideoMetadata;
}
```

### MessageItem Integration
The `MessageItem` component automatically renders video embeds when present in message data.

## Data Structure

### VideoMetadata
```typescript
interface VideoMetadata {
  type: 'youtube' | 'twitch' | 'vimeo' | 'direct';
  url: string;
  videoId?: string;
  title?: string;
  thumbnail?: string;
  duration?: number;  // in seconds
  author?: string;
  embedUrl?: string;
}
```

### Message Embeds Field
```json
{
  "embeds": {
    "videos": [
      {
        "type": "youtube",
        "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        "videoId": "dQw4w9WgXcQ",
        "title": "Video Title",
        "thumbnail": "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
        "author": "Channel Name",
        "embedUrl": "https://www.youtube.com/embed/dQw4w9WgXcQ"
      }
    ]
  }
}
```

## URL Pattern Detection

### YouTube
- `https://www.youtube.com/watch?v=VIDEO_ID`
- `https://youtu.be/VIDEO_ID`
- `https://www.youtube.com/embed/VIDEO_ID`

### Twitch
- `https://www.twitch.tv/videos/VIDEO_ID`
- `https://clips.twitch.tv/CLIP_ID`

### Vimeo
- `https://vimeo.com/VIDEO_ID`
- `https://vimeo.com/video/VIDEO_ID`

### Direct Video Files
- URLs ending with `.mp4`, `.webm`, `.ogg`, `.mov`

## Security

### Content Security Policy
The helmet CSP configuration allows iframe embeds from:
- `https://www.youtube.com`
- `https://player.vimeo.com`
- `https://player.twitch.tv`
- `https://clips.twitch.tv`

### Twitch Parent Domain
Twitch embeds require a `parent` parameter. The service automatically adds the frontend URL as the parent domain.

## Caching Strategy

### Redis Cache
- **Key format**: `video:metadata:<base64_url>`
- **TTL**: 24 hours (86400 seconds)
- **Purpose**: Reduce API calls and improve performance

### Cache Flow
1. Check Redis cache for URL
2. If cached, return immediately
3. If not cached, fetch from oEmbed API
4. Store in cache with TTL
5. Return metadata

## Error Handling

### API Failures
If oEmbed API fails, the service returns basic metadata:
- Video ID extracted from URL
- Default thumbnail URL
- Embed URL

### Invalid URLs
Non-video URLs are silently ignored and not embedded.

## Performance Considerations

1. **Async Processing**: Video metadata extraction is non-blocking
2. **Batch Processing**: Multiple videos in one message are processed in parallel
3. **Caching**: Redis cache prevents redundant API calls
4. **Lazy Loading**: Video players only load when user clicks play

## Testing

Test file: `packages/backend/src/modules/videos/__tests__/video-metadata.service.test.ts`

**Test Coverage**:
- URL detection for all platforms
- Metadata extraction
- Multiple video handling
- Invalid URL handling

## Usage Example

### Sending a Message with Video
```typescript
// User sends message with video URL
const message = {
  content: "Check out this video: https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  channelId: "channel-id"
};

// Backend automatically:
// 1. Detects YouTube URL
// 2. Fetches metadata
// 3. Stores in message.embeds.videos
// 4. Returns message with embeds
```

### Frontend Rendering
```tsx
// MessageItem automatically renders VideoEmbed components
<MessageItem message={message} />

// Renders:
// - Message text
// - Video thumbnail with play button
// - Video metadata
// - Click to play inline
```

## Future Enhancements

Potential improvements:
1. Support for more platforms (Dailymotion, Facebook, etc.)
2. Video playlist support
3. Timestamp links (e.g., `?t=30s`)
4. Video quality selection
5. Autoplay options
6. Picture-in-picture support
7. Video download options
8. Thumbnail generation for direct video files

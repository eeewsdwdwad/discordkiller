# Video Embeds - Quick Test Guide

## Testing the Implementation

### 1. Backend API Test

Test the video metadata endpoint:

```bash
# Get auth token first
TOKEN="your-jwt-token"

# Test YouTube video
curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:3000/api/videos/metadata?url=https://www.youtube.com/watch?v=dQw4w9WgXcQ"

# Expected response:
{
  "type": "youtube",
  "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "videoId": "dQw4w9WgXcQ",
  "title": "Rick Astley - Never Gonna Give You Up",
  "thumbnail": "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
  "author": "Rick Astley",
  "embedUrl": "https://www.youtube.com/embed/dQw4w9WgXcQ"
}
```

### 2. Message Creation Test

Send a message with a video URL:

```bash
curl -X POST http://localhost:3000/api/messages \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "channelId": "your-channel-id",
    "content": "Check out this video: https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  }'

# The response should include embeds.videos array with video metadata
```

### 3. Frontend Test

1. **Login to NEXUS**
2. **Navigate to any channel**
3. **Send a message with a video URL:**
   - YouTube: `https://www.youtube.com/watch?v=dQw4w9WgXcQ`
   - Twitch: `https://www.twitch.tv/videos/123456789`
   - Vimeo: `https://vimeo.com/123456789`
   - Direct: `https://example.com/video.mp4`

4. **Verify the video embed appears:**
   - ✅ Thumbnail is displayed
   - ✅ Platform badge shows (YouTube/Twitch/Vimeo)
   - ✅ Play button overlay is visible
   - ✅ Video metadata (title, author) is shown
   - ✅ Clicking play button loads video player
   - ✅ Video plays inline

### 4. Multiple Videos Test

Send a message with multiple video URLs:

```
Check out these videos:
https://www.youtube.com/watch?v=dQw4w9WgXcQ
https://vimeo.com/123456789
```

Verify both videos are embedded separately.

### 5. Redis Cache Test

```bash
# First request - fetches from API
time curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:3000/api/videos/metadata?url=https://www.youtube.com/watch?v=dQw4w9WgXcQ"

# Second request - should be faster (from cache)
time curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:3000/api/videos/metadata?url=https://www.youtube.com/watch?v=dQw4w9WgXcQ"
```

### 6. Error Handling Test

Test with invalid URLs:

```bash
# Non-video URL
curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:3000/api/videos/metadata?url=https://example.com/page"

# Expected: 404 or error response

# Invalid URL format
curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:3000/api/videos/metadata?url=not-a-url"

# Expected: 400 validation error
```

## Test URLs

### YouTube
- Standard: `https://www.youtube.com/watch?v=dQw4w9WgXcQ`
- Short: `https://youtu.be/dQw4w9WgXcQ`
- Embed: `https://www.youtube.com/embed/dQw4w9WgXcQ`

### Twitch
- Video: `https://www.twitch.tv/videos/123456789`
- Clip: `https://clips.twitch.tv/AwesomeClipName`

### Vimeo
- Standard: `https://vimeo.com/123456789`
- With path: `https://vimeo.com/video/123456789`

### Direct Video
- MP4: `https://example.com/video.mp4`
- WebM: `https://example.com/video.webm`

## Troubleshooting

### Video doesn't embed
1. Check browser console for CSP errors
2. Verify frameSrc directive in helmet configuration
3. Check if video URL is supported

### Thumbnail doesn't load
1. Check network tab for failed image requests
2. Verify CORS headers allow image loading
3. Check if thumbnail URL is valid

### Video doesn't play
1. Verify iframe is loaded (check Elements tab)
2. Check for JavaScript errors
3. Verify video platform is accessible

### Metadata not fetching
1. Check Redis connection
2. Verify oEmbed API is accessible
3. Check backend logs for errors

## Expected Behavior

### Message with Video URL
1. User types message with video URL
2. Backend detects video URL automatically
3. Fetches metadata from platform API
4. Caches metadata in Redis (24h TTL)
5. Stores metadata in message.embeds.videos
6. Frontend renders VideoEmbed component
7. User sees thumbnail with play button
8. Clicking play loads video player inline

### Performance
- First load: ~200-500ms (API call)
- Cached load: ~10-50ms (Redis)
- Video player load: On-demand (click to play)

## Success Criteria

✅ Video URLs are automatically detected in messages
✅ Video metadata is fetched and cached
✅ Video embeds render with thumbnails
✅ Play button works and loads video inline
✅ Multiple videos per message work
✅ All supported platforms work (YouTube, Twitch, Vimeo, direct)
✅ Error handling works for invalid URLs
✅ CSP allows iframe embeds
✅ Dark mode styling works
✅ Responsive design works on mobile

import { VideoMetadataService } from '../video-metadata.service';

describe('VideoMetadataService', () => {
  describe('detectVideoUrls', () => {
    it('should detect YouTube URLs', () => {
      const content = 'Check this out: https://www.youtube.com/watch?v=dQw4w9WgXcQ';
      const urls = VideoMetadataService.detectVideoUrls(content);
      expect(urls).toHaveLength(1);
      expect(urls[0]).toContain('youtube.com');
    });

    it('should detect Twitch URLs', () => {
      const content = 'Watch this: https://www.twitch.tv/videos/123456789';
      const urls = VideoMetadataService.detectVideoUrls(content);
      expect(urls).toHaveLength(1);
      expect(urls[0]).toContain('twitch.tv');
    });

    it('should detect Vimeo URLs', () => {
      const content = 'Great video: https://vimeo.com/123456789';
      const urls = VideoMetadataService.detectVideoUrls(content);
      expect(urls).toHaveLength(1);
      expect(urls[0]).toContain('vimeo.com');
    });

    it('should detect direct video file URLs', () => {
      const content = 'Download: https://example.com/video.mp4';
      const urls = VideoMetadataService.detectVideoUrls(content);
      expect(urls).toHaveLength(1);
      expect(urls[0]).toContain('.mp4');
    });

    it('should detect multiple video URLs', () => {
      const content = 'Videos: https://youtube.com/watch?v=abc123 and https://vimeo.com/456789';
      const urls = VideoMetadataService.detectVideoUrls(content);
      expect(urls).toHaveLength(2);
    });

    it('should return empty array for non-video URLs', () => {
      const content = 'Check this: https://example.com/page';
      const urls = VideoMetadataService.detectVideoUrls(content);
      expect(urls).toHaveLength(0);
    });
  });

  describe('extractMetadata', () => {
    it('should extract YouTube metadata', async () => {
      const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
      const metadata = await VideoMetadataService.extractMetadata(url);

      expect(metadata).toBeDefined();
      expect(metadata?.type).toBe('youtube');
      expect(metadata?.videoId).toBe('dQw4w9WgXcQ');
      expect(metadata?.embedUrl).toContain('youtube.com/embed');
    });

    it('should return null for invalid URLs', async () => {
      const url = 'https://example.com/not-a-video';
      const metadata = await VideoMetadataService.extractMetadata(url);
      expect(metadata).toBeNull();
    });
  });
});

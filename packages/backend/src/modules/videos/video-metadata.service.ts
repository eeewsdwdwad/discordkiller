import redis from '../../config/redis.js';
import { logger } from '../../utils/logger.js';

export interface VideoMetadata {
  type: 'youtube' | 'twitch' | 'vimeo' | 'direct';
  url: string;
  videoId?: string;
  title?: string;
  thumbnail?: string;
  duration?: number;
  author?: string;
  embedUrl?: string;
}

export class VideoMetadataService {
  private static readonly CACHE_TTL = 86400; // 24 hours
  private static readonly CACHE_PREFIX = 'video:metadata:';

  // URL patterns for video platforms
  private static readonly YOUTUBE_REGEX = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
  private static readonly TWITCH_REGEX = /(?:twitch\.tv\/videos\/|clips\.twitch\.tv\/)([a-zA-Z0-9_-]+)/i;
  private static readonly VIMEO_REGEX = /vimeo\.com\/(?:video\/)?(\d+)/i;
  private static readonly DIRECT_VIDEO_REGEX = /\.(mp4|webm|ogg|mov)(?:\?|$)/i;

  /**
   * Detect video URLs in message content
   */
  static detectVideoUrls(content: string): string[] {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const urls = content.match(urlRegex) || [];

    return urls.filter(url =>
      this.YOUTUBE_REGEX.test(url) ||
      this.TWITCH_REGEX.test(url) ||
      this.VIMEO_REGEX.test(url) ||
      this.DIRECT_VIDEO_REGEX.test(url)
    );
  }

  /**
   * Extract metadata from video URL
   */
  static async extractMetadata(url: string): Promise<VideoMetadata | null> {
    try {
      // Check cache first
      const cached = await this.getCachedMetadata(url);
      if (cached) {
        return cached;
      }

      let metadata: VideoMetadata | null = null;

      // YouTube
      if (this.YOUTUBE_REGEX.test(url)) {
        metadata = await this.extractYouTubeMetadata(url);
      }
      // Twitch
      else if (this.TWITCH_REGEX.test(url)) {
        metadata = await this.extractTwitchMetadata(url);
      }
      // Vimeo
      else if (this.VIMEO_REGEX.test(url)) {
        metadata = await this.extractVimeoMetadata(url);
      }
      // Direct video file
      else if (this.DIRECT_VIDEO_REGEX.test(url)) {
        metadata = this.extractDirectVideoMetadata(url);
      }

      // Cache the metadata
      if (metadata) {
        await this.cacheMetadata(url, metadata);
      }

      return metadata;
    } catch (error) {
      logger.error('Failed to extract video metadata', { error, url });
      return null;
    }
  }

  /**
   * Extract YouTube video metadata
   */
  private static async extractYouTubeMetadata(url: string): Promise<VideoMetadata | null> {
    const match = url.match(this.YOUTUBE_REGEX);
    if (!match) return null;

    const videoId = match[1];

    try {
      // Use YouTube oEmbed API (no API key required)
      const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
      const response = await fetch(oembedUrl);

      if (!response.ok) {
        throw new Error(`YouTube oEmbed API error: ${response.status}`);
      }

      const data = await response.json();

      return {
        type: 'youtube',
        url,
        videoId,
        title: data.title,
        thumbnail: data.thumbnail_url || `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        author: data.author_name,
        embedUrl: `https://www.youtube.com/embed/${videoId}`,
      };
    } catch (error) {
      logger.error('Failed to fetch YouTube metadata', { error, videoId });

      // Return basic metadata as fallback
      return {
        type: 'youtube',
        url,
        videoId,
        thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        embedUrl: `https://www.youtube.com/embed/${videoId}`,
      };
    }
  }

  /**
   * Extract Twitch video metadata
   */
  private static async extractTwitchMetadata(url: string): Promise<VideoMetadata | null> {
    const match = url.match(this.TWITCH_REGEX);
    if (!match) return null;

    const videoId = match[1];
    const isClip = url.includes('clips.twitch.tv');

    try {
      // Use Twitch oEmbed API
      const oembedUrl = `https://api.twitch.tv/v5/oembed?url=${encodeURIComponent(url)}`;
      const response = await fetch(oembedUrl);

      if (!response.ok) {
        throw new Error(`Twitch oEmbed API error: ${response.status}`);
      }

      const data = await response.json();

      return {
        type: 'twitch',
        url,
        videoId,
        title: data.title,
        thumbnail: data.thumbnail_url,
        author: data.author_name,
        embedUrl: isClip
          ? `https://clips.twitch.tv/embed?clip=${videoId}&parent=${process.env.FRONTEND_URL || 'localhost'}`
          : `https://player.twitch.tv/?video=${videoId}&parent=${process.env.FRONTEND_URL || 'localhost'}`,
      };
    } catch (error) {
      logger.error('Failed to fetch Twitch metadata', { error, videoId });

      // Return basic metadata as fallback
      return {
        type: 'twitch',
        url,
        videoId,
        embedUrl: isClip
          ? `https://clips.twitch.tv/embed?clip=${videoId}&parent=${process.env.FRONTEND_URL || 'localhost'}`
          : `https://player.twitch.tv/?video=${videoId}&parent=${process.env.FRONTEND_URL || 'localhost'}`,
      };
    }
  }

  /**
   * Extract Vimeo video metadata
   */
  private static async extractVimeoMetadata(url: string): Promise<VideoMetadata | null> {
    const match = url.match(this.VIMEO_REGEX);
    if (!match) return null;

    const videoId = match[1];

    try {
      // Use Vimeo oEmbed API
      const oembedUrl = `https://vimeo.com/api/oembed.json?url=https://vimeo.com/${videoId}`;
      const response = await fetch(oembedUrl);

      if (!response.ok) {
        throw new Error(`Vimeo oEmbed API error: ${response.status}`);
      }

      const data = await response.json();

      return {
        type: 'vimeo',
        url,
        videoId,
        title: data.title,
        thumbnail: data.thumbnail_url,
        author: data.author_name,
        duration: data.duration,
        embedUrl: `https://player.vimeo.com/video/${videoId}`,
      };
    } catch (error) {
      logger.error('Failed to fetch Vimeo metadata', { error, videoId });

      // Return basic metadata as fallback
      return {
        type: 'vimeo',
        url,
        videoId,
        embedUrl: `https://player.vimeo.com/video/${videoId}`,
      };
    }
  }

  /**
   * Extract direct video file metadata
   */
  private static extractDirectVideoMetadata(url: string): VideoMetadata {
    const filename = url.split('/').pop()?.split('?')[0] || 'video';

    return {
      type: 'direct',
      url,
      title: filename,
      embedUrl: url,
    };
  }

  /**
   * Get cached metadata from Redis
   */
  private static async getCachedMetadata(url: string): Promise<VideoMetadata | null> {
    try {
      const key = this.CACHE_PREFIX + Buffer.from(url).toString('base64');
      const cached = await redis.get(key);

      if (cached) {
        return JSON.parse(cached);
      }

      return null;
    } catch (error) {
      logger.error('Failed to get cached video metadata', { error, url });
      return null;
    }
  }

  /**
   * Cache metadata in Redis
   */
  private static async cacheMetadata(url: string, metadata: VideoMetadata): Promise<void> {
    try {
      const key = this.CACHE_PREFIX + Buffer.from(url).toString('base64');
      await redis.setEx(key, this.CACHE_TTL, JSON.stringify(metadata));
    } catch (error) {
      logger.error('Failed to cache video metadata', { error, url });
    }
  }

  /**
   * Process message content and extract all video embeds
   */
  static async processMessageEmbeds(content: string): Promise<VideoMetadata[]> {
    const videoUrls = this.detectVideoUrls(content);

    if (videoUrls.length === 0) {
      return [];
    }

    const metadataPromises = videoUrls.map(url => this.extractMetadata(url));
    const results = await Promise.all(metadataPromises);

    return results.filter((metadata): metadata is VideoMetadata => metadata !== null);
  }
}

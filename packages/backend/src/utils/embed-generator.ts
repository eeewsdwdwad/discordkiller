import axios from 'axios';
import * as cheerio from 'cheerio';
import { logger } from './logger.js';

export interface Embed {
  type: 'link' | 'image' | 'video';
  url: string;
  title?: string;
  description?: string;
  image?: string;
  siteName?: string;
  favicon?: string;
}

const URL_REGEX = /(https?:\/\/[^\s]+)/g;

/**
 * Extract URLs from message content
 */
export function extractUrls(content: string): string[] {
  const matches = content.match(URL_REGEX);
  return matches || [];
}

/**
 * Generate embed from URL by fetching metadata
 */
export async function generateEmbed(url: string): Promise<Embed | null> {
  try {
    // Validate URL
    const urlObj = new URL(url);

    // Check if it's a direct image
    if (/\.(jpg|jpeg|png|gif|webp)$/i.test(urlObj.pathname)) {
      return {
        type: 'image',
        url,
        image: url,
      };
    }

    // Fetch page with timeout
    const response = await axios.get(url, {
      timeout: 5000,
      maxRedirects: 5,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; NexusBot/1.0)',
      },
    });

    const html = response.data;
    const $ = cheerio.load(html);

    // Extract Open Graph tags
    const ogTitle = $('meta[property="og:title"]').attr('content');
    const ogDescription = $('meta[property="og:description"]').attr('content');
    const ogImage = $('meta[property="og:image"]').attr('content');
    const ogType = $('meta[property="og:type"]').attr('content');
    const ogSiteName = $('meta[property="og:site_name"]').attr('content');

    // Fallback to Twitter Card tags
    const twitterTitle = $('meta[name="twitter:title"]').attr('content');
    const twitterDescription = $('meta[name="twitter:description"]').attr('content');
    const twitterImage = $('meta[name="twitter:image"]').attr('content');

    // Fallback to standard HTML tags
    const htmlTitle = $('title').text();
    const htmlDescription = $('meta[name="description"]').attr('content');
    const favicon = $('link[rel="icon"]').attr('href') || $('link[rel="shortcut icon"]').attr('href');

    const title = ogTitle || twitterTitle || htmlTitle;
    const description = ogDescription || twitterDescription || htmlDescription;
    const image = ogImage || twitterImage;

    if (!title && !description && !image) {
      return null;
    }

    // Determine embed type
    let type: 'link' | 'image' | 'video' = 'link';
    if (ogType === 'video' || url.includes('youtube.com') || url.includes('youtu.be')) {
      type = 'video';
    } else if (image) {
      type = 'image';
    }

    return {
      type,
      url,
      title: title?.substring(0, 256),
      description: description?.substring(0, 512),
      image: image ? new URL(image, url).href : undefined,
      siteName: ogSiteName,
      favicon: favicon ? new URL(favicon, url).href : undefined,
    };
  } catch (error) {
    logger.error('Failed to generate embed', { error, url });
    return null;
  }
}

/**
 * Generate embeds for all URLs in message content
 */
export async function generateEmbeds(content: string): Promise<Embed[]> {
  const urls = extractUrls(content);
  const embeds: Embed[] = [];

  // Limit to first 3 URLs to avoid abuse
  const limitedUrls = urls.slice(0, 3);

  for (const url of limitedUrls) {
    try {
      const embed = await generateEmbed(url);
      if (embed) {
        embeds.push(embed);
      }
    } catch (error) {
      logger.error('Failed to generate embed for URL', { error, url });
    }
  }

  return embeds;
}

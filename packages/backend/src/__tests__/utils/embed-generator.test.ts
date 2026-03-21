import { extractUrls, generateEmbed } from '../../utils/embed-generator.js';

describe('Embed Generator', () => {
  describe('extractUrls', () => {
    it('should extract URLs from text', () => {
      const text = 'Check out https://example.com and http://test.com';
      const urls = extractUrls(text);
      expect(urls).toEqual(['https://example.com', 'http://test.com']);
    });

    it('should return empty array if no URLs', () => {
      const text = 'No URLs here';
      const urls = extractUrls(text);
      expect(urls).toEqual([]);
    });

    it('should handle multiple URLs', () => {
      const text = 'https://a.com https://b.com https://c.com';
      const urls = extractUrls(text);
      expect(urls).toHaveLength(3);
    });
  });

  describe('generateEmbed', () => {
    it('should detect direct image URLs', async () => {
      const url = 'https://example.com/image.jpg';
      const embed = await generateEmbed(url);

      expect(embed).not.toBeNull();
      expect(embed?.type).toBe('image');
      expect(embed?.url).toBe(url);
      expect(embed?.image).toBe(url);
    });

    it('should handle invalid URLs', async () => {
      const url = 'not-a-url';
      const embed = await generateEmbed(url);
      expect(embed).toBeNull();
    });

    it('should timeout on slow requests', async () => {
      const url = 'https://httpstat.us/200?sleep=10000';
      const embed = await generateEmbed(url);
      expect(embed).toBeNull();
    }, 10000);
  });
});

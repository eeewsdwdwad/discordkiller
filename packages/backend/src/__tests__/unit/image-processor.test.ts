import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import fs from 'fs/promises';
import path from 'path';
import {
  isProcessableImage,
  extractImageMetadata,
  processImage,
  cleanupProcessedImages,
  getOptimalImageSize,
  IMAGE_SIZES,
} from '../../utils/image-processor.js';

describe('Image Processor', () => {
  const testDir = path.join(process.cwd(), 'test-uploads');
  const testImagePath = path.join(testDir, 'test-image.jpg');

  beforeEach(async () => {
    // Create test directory
    await fs.mkdir(testDir, { recursive: true });
  });

  afterEach(async () => {
    // Clean up test directory
    try {
      await fs.rm(testDir, { recursive: true, force: true });
    } catch (error) {
      // Ignore cleanup errors
    }
  });

  describe('isProcessableImage', () => {
    it('should return true for supported image types', () => {
      expect(isProcessableImage('image/jpeg')).toBe(true);
      expect(isProcessableImage('image/png')).toBe(true);
      expect(isProcessableImage('image/webp')).toBe(true);
      expect(isProcessableImage('image/gif')).toBe(true);
    });

    it('should return false for unsupported types', () => {
      expect(isProcessableImage('application/pdf')).toBe(false);
      expect(isProcessableImage('text/plain')).toBe(false);
      expect(isProcessableImage('video/mp4')).toBe(false);
    });
  });

  describe('getOptimalImageSize', () => {
    it('should return SMALL for dimensions <= 150', () => {
      expect(getOptimalImageSize(100, 100)).toBe('SMALL');
      expect(getOptimalImageSize(150, 150)).toBe('SMALL');
    });

    it('should return THUMBNAIL for dimensions <= 300', () => {
      expect(getOptimalImageSize(200, 200)).toBe('THUMBNAIL');
      expect(getOptimalImageSize(300, 300)).toBe('THUMBNAIL');
    });

    it('should return MEDIUM for dimensions <= 800', () => {
      expect(getOptimalImageSize(500, 500)).toBe('MEDIUM');
      expect(getOptimalImageSize(800, 800)).toBe('MEDIUM');
    });

    it('should return LARGE for dimensions <= 1920', () => {
      expect(getOptimalImageSize(1000, 1000)).toBe('LARGE');
      expect(getOptimalImageSize(1920, 1920)).toBe('LARGE');
    });

    it('should return ORIGINAL for dimensions > 1920', () => {
      expect(getOptimalImageSize(2000, 2000)).toBe('ORIGINAL');
      expect(getOptimalImageSize(4096, 4096)).toBe('ORIGINAL');
    });

    it('should use max dimension for non-square images', () => {
      expect(getOptimalImageSize(100, 200)).toBe('THUMBNAIL');
      expect(getOptimalImageSize(200, 100)).toBe('THUMBNAIL');
    });
  });

  describe('IMAGE_SIZES', () => {
    it('should have correct size configurations', () => {
      expect(IMAGE_SIZES.SMALL).toEqual({ width: 150, height: 150, name: 'small' });
      expect(IMAGE_SIZES.THUMBNAIL).toEqual({ width: 300, height: 300, name: 'thumbnail' });
      expect(IMAGE_SIZES.MEDIUM).toEqual({ width: 800, height: 800, name: 'medium' });
      expect(IMAGE_SIZES.LARGE).toEqual({ width: 1920, height: 1920, name: 'large' });
      expect(IMAGE_SIZES.ORIGINAL).toEqual({ width: 4096, height: 4096, name: 'original' });
    });
  });
});

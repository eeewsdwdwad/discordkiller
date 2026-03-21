import sharp from 'sharp';
import path from 'path';
import fs from 'fs/promises';
import { logger } from './logger.js';

/**
 * Image size configurations
 */
export const IMAGE_SIZES = {
  ORIGINAL: { width: 4096, height: 4096, name: 'original' },
  LARGE: { width: 1920, height: 1920, name: 'large' },
  MEDIUM: { width: 800, height: 800, name: 'medium' },
  THUMBNAIL: { width: 300, height: 300, name: 'thumbnail' },
  SMALL: { width: 150, height: 150, name: 'small' },
} as const;

/**
 * Supported image MIME types for processing
 */
export const PROCESSABLE_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/bmp',
  'image/tiff',
];

/**
 * Image metadata interface
 */
export interface ImageMetadata {
  width: number;
  height: number;
  format: string;
  size: number;
  hasAlpha: boolean;
  isAnimated: boolean;
  exif?: Record<string, any>;
}

/**
 * Processed image result
 */
export interface ProcessedImage {
  path: string;
  size: number;
  width: number;
  height: number;
  format: string;
}

/**
 * Image processing result
 */
export interface ImageProcessingResult {
  isImage: boolean;
  metadata?: ImageMetadata;
  sizes?: {
    original?: ProcessedImage;
    large?: ProcessedImage;
    medium?: ProcessedImage;
    thumbnail?: ProcessedImage;
    small?: ProcessedImage;
  };
  webp?: {
    original?: ProcessedImage;
    large?: ProcessedImage;
    medium?: ProcessedImage;
    thumbnail?: ProcessedImage;
    small?: ProcessedImage;
  };
}

/**
 * Check if a file is a processable image
 */
export function isProcessableImage(mimetype: string): boolean {
  return PROCESSABLE_IMAGE_TYPES.includes(mimetype);
}

/**
 * Extract image metadata including EXIF data
 */
export async function extractImageMetadata(filePath: string): Promise<ImageMetadata> {
  try {
    const image = sharp(filePath);
    const metadata = await image.metadata();

    // Extract safe EXIF data (remove sensitive location data)
    const safeExif: Record<string, any> = {};
    if (metadata.exif) {
      const exifData = metadata.exif as any;
      // Only include non-sensitive EXIF data
      const allowedFields = [
        'Make', 'Model', 'Software', 'DateTime',
        'ColorSpace', 'PixelXDimension', 'PixelYDimension',
      ];

      for (const field of allowedFields) {
        if (exifData[field]) {
          safeExif[field] = exifData[field];
        }
      }
    }

    return {
      width: metadata.width || 0,
      height: metadata.height || 0,
      format: metadata.format || 'unknown',
      size: metadata.size || 0,
      hasAlpha: metadata.hasAlpha || false,
      isAnimated: (metadata.pages || 1) > 1,
      exif: Object.keys(safeExif).length > 0 ? safeExif : undefined,
    };
  } catch (error) {
    logger.error('Failed to extract image metadata', { error, filePath });
    throw error;
  }
}

/**
 * Resize and compress an image
 */
async function resizeImage(
  inputPath: string,
  outputPath: string,
  maxWidth: number,
  maxHeight: number,
  quality: number = 80
): Promise<ProcessedImage> {
  try {
    const image = sharp(inputPath);
    const metadata = await image.metadata();

    // Resize with aspect ratio preservation
    await image
      .resize(maxWidth, maxHeight, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .jpeg({ quality, mozjpeg: true })
      .png({ quality, compressionLevel: 9 })
      .toFile(outputPath);

    const stats = await fs.stat(outputPath);
    const processedMetadata = await sharp(outputPath).metadata();

    return {
      path: outputPath,
      size: stats.size,
      width: processedMetadata.width || 0,
      height: processedMetadata.height || 0,
      format: processedMetadata.format || 'unknown',
    };
  } catch (error) {
    logger.error('Failed to resize image', { error, inputPath, outputPath });
    throw error;
  }
}

/**
 * Convert image to WebP format
 */

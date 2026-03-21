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
async function convertToWebP(
  inputPath: string,
  outputPath: string,
  maxWidth: number,
  maxHeight: number,
  quality: number = 80
): Promise<ProcessedImage> {
  try {
    await sharp(inputPath)
      .resize(maxWidth, maxHeight, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality })
      .toFile(outputPath);

    const stats = await fs.stat(outputPath);
    const metadata = await sharp(outputPath).metadata();

    return {
      path: outputPath,
      size: stats.size,
      width: metadata.width || 0,
      height: metadata.height || 0,
      format: 'webp',
    };
  } catch (error) {
    logger.error('Failed to convert image to WebP', { error, inputPath, outputPath });
    throw error;
  }
}

/**
 * Generate a filename for processed images
 */
function generateProcessedFilename(
  originalPath: string,
  sizeName: string,
  format?: string
): string {
  const parsed = path.parse(originalPath);
  const ext = format ? `.${format}` : parsed.ext;
  return path.join(parsed.dir, `${parsed.name}-${sizeName}${ext}`);
}

/**
 * Process an uploaded image: compress, generate thumbnails, and convert to WebP
 */
export async function processImage(
  filePath: string,
  mimetype: string
): Promise<ImageProcessingResult> {
  if (!isProcessableImage(mimetype)) {
    return { isImage: false };
  }

  try {
    const metadata = await extractImageMetadata(filePath);
    const result: ImageProcessingResult = {
      isImage: true,
      metadata,
      sizes: {},
      webp: {},
    };

    // Process original size
    const originalPath = generateProcessedFilename(filePath, IMAGE_SIZES.ORIGINAL.name);
    result.sizes!.original = await resizeImage(
      filePath,
      originalPath,
      IMAGE_SIZES.ORIGINAL.width,
      IMAGE_SIZES.ORIGINAL.height,
      80
    );

    // Generate large size
    const largePath = generateProcessedFilename(filePath, IMAGE_SIZES.LARGE.name);
    result.sizes!.large = await resizeImage(
      filePath,
      largePath,
      IMAGE_SIZES.LARGE.width,
      IMAGE_SIZES.LARGE.height,
      80
    );

    // Generate medium size
    const mediumPath = generateProcessedFilename(filePath, IMAGE_SIZES.MEDIUM.name);
    result.sizes!.medium = await resizeImage(
      filePath,
      mediumPath,
      IMAGE_SIZES.MEDIUM.width,
      IMAGE_SIZES.MEDIUM.height,
      80
    );

    // Generate thumbnail
    const thumbnailPath = generateProcessedFilename(filePath, IMAGE_SIZES.THUMBNAIL.name);
    result.sizes!.thumbnail = await resizeImage(
      filePath,
      thumbnailPath,
      IMAGE_SIZES.THUMBNAIL.width,
      IMAGE_SIZES.THUMBNAIL.height,
      80
    );

    // Generate small thumbnail
    const smallPath = generateProcessedFilename(filePath, IMAGE_SIZES.SMALL.name);
    result.sizes!.small = await resizeImage(
      filePath,
      smallPath,
      IMAGE_SIZES.SMALL.width,
      IMAGE_SIZES.SMALL.height,
      80
    );

    // Convert to WebP for all sizes
    const webpOriginalPath = generateProcessedFilename(filePath, IMAGE_SIZES.ORIGINAL.name, 'webp');
    result.webp!.original = await convertToWebP(
      filePath,
      webpOriginalPath,
      IMAGE_SIZES.ORIGINAL.width,
      IMAGE_SIZES.ORIGINAL.height,
      80
    );

    const webpLargePath = generateProcessedFilename(filePath, IMAGE_SIZES.LARGE.name, 'webp');
    result.webp!.large = await convertToWebP(
      filePath,
      webpLargePath,
      IMAGE_SIZES.LARGE.width,
      IMAGE_SIZES.LARGE.height,
      80
    );

    const webpMediumPath = generateProcessedFilename(filePath, IMAGE_SIZES.MEDIUM.name, 'webp');
    result.webp!.medium = await convertToWebP(
      filePath,
      webpMediumPath,
      IMAGE_SIZES.MEDIUM.width,
      IMAGE_SIZES.MEDIUM.height,
      80
    );

    const webpThumbnailPath = generateProcessedFilename(filePath, IMAGE_SIZES.THUMBNAIL.name, 'webp');
    result.webp!.thumbnail = await convertToWebP(
      filePath,
      webpThumbnailPath,
      IMAGE_SIZES.THUMBNAIL.width,
      IMAGE_SIZES.THUMBNAIL.height,
      80
    );

    const webpSmallPath = generateProcessedFilename(filePath, IMAGE_SIZES.SMALL.name, 'webp');
    result.webp!.small = await convertToWebP(
      filePath,
      webpSmallPath,
      IMAGE_SIZES.SMALL.width,
      IMAGE_SIZES.SMALL.height,
      80
    );

    await fs.unlink(filePath);

    logger.info('Image processed successfully', {
      originalPath: filePath,
      metadata,
      sizesGenerated: Object.keys(result.sizes!).length,
      webpGenerated: Object.keys(result.webp!).length,
    });

    return result;
  } catch (error) {
    logger.error('Failed to process image', { error, filePath });
    await cleanupProcessedImages(filePath);
    throw error;
  }
}

/**
 * Clean up all processed versions of an image
 */
export async function cleanupProcessedImages(originalPath: string): Promise<void> {
  const sizesToClean = Object.values(IMAGE_SIZES).map((size) => size.name);
  const formats = ['', 'webp'];

  for (const sizeName of sizesToClean) {
    for (const format of formats) {
      try {
        const filePath = generateProcessedFilename(
          originalPath,
          sizeName,
          format || undefined
        );
        await fs.unlink(filePath);
      } catch (error) {
        // Ignore errors if file doesn't exist
      }
    }
  }

  try {
    await fs.unlink(originalPath);
  } catch (error) {
    // Ignore if already deleted
  }
}

/**
 * Get the appropriate image size based on requested dimensions
 */
export function getOptimalImageSize(
  requestedWidth: number,
  requestedHeight: number
): keyof typeof IMAGE_SIZES {
  const maxDimension = Math.max(requestedWidth, requestedHeight);

  if (maxDimension <= IMAGE_SIZES.SMALL.width) {
    return 'SMALL';
  } else if (maxDimension <= IMAGE_SIZES.THUMBNAIL.width) {
    return 'THUMBNAIL';
  } else if (maxDimension <= IMAGE_SIZES.MEDIUM.width) {
    return 'MEDIUM';
  } else if (maxDimension <= IMAGE_SIZES.LARGE.width) {
    return 'LARGE';
  } else {
    return 'ORIGINAL';
  }
}

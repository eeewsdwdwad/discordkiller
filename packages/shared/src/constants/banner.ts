export const BANNER_SIZE_LIMITS = {
  STATIC: 10 * 1024 * 1024, // 10MB for static images
  ANIMATED: 10 * 1024 * 1024, // 10MB for animated banners
};

export const BANNER_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif', // Animated banners (Level 3+)
] as const;

export const BANNER_REQUIREMENTS = {
  MIN_BOOST_LEVEL: 2, // Boost Level 2+ required for banners
  ANIMATED_BOOST_LEVEL: 3, // Boost Level 3 required for animated banners
  RECOMMENDED_WIDTH: 960,
  RECOMMENDED_HEIGHT: 540,
  ASPECT_RATIO: '16:9',
};

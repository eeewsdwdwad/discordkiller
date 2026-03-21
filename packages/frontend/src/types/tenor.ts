// Tenor API v2 TypeScript types
// Documentation: https://tenor.com/gifapi/documentation

export interface TenorGif {
  id: string;
  title: string;
  media_formats: {
    gif: TenorMediaFormat;
    tinygif: TenorMediaFormat;
    nanogif: TenorMediaFormat;
    mediumgif: TenorMediaFormat;
    mp4: TenorMediaFormat;
    tinymp4: TenorMediaFormat;
    nanomp4: TenorMediaFormat;
    webm: TenorMediaFormat;
    tinywebm: TenorMediaFormat;
    nanowebm: TenorMediaFormat;
  };
  created: number;
  content_description: string;
  itemurl: string;
  url: string;
  tags: string[];
  flags: string[];
  hasaudio: boolean;
}

export interface TenorMediaFormat {
  url: string;
  duration: number;
  preview: string;
  dims: [number, number];
  size: number;
}

export interface TenorSearchResponse {
  results: TenorGif[];
  next: string;
}

export interface TenorFeaturedResponse {
  results: TenorGif[];
  next: string;
}

export interface TenorAutocompleteResponse {
  results: string[];
}

export interface TenorCategory {
  searchterm: string;
  path: string;
  image: string;
  name: string;
}

export interface TenorCategoriesResponse {
  tags: TenorCategory[];
}

import React, { useState } from 'react';
import { Play, ExternalLink } from 'lucide-react';

interface VideoMetadata {
  type: 'youtube' | 'twitch' | 'vimeo' | 'direct';
  url: string;
  videoId?: string;
  title?: string;
  thumbnail?: string;
  duration?: number;
  author?: string;
  embedUrl?: string;
}

interface VideoEmbedProps {
  metadata: VideoMetadata;
}

export const VideoEmbed: React.FC<VideoEmbedProps> = ({ metadata }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const handlePlay = () => {
    setIsPlaying(true);
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return null;

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getPlatformName = () => {
    switch (metadata.type) {
      case 'youtube':
        return 'YouTube';
      case 'twitch':
        return 'Twitch';
      case 'vimeo':
        return 'Vimeo';
      default:
        return 'Video';
    }
  };

  const getPlatformColor = () => {
    switch (metadata.type) {
      case 'youtube':
        return 'bg-red-600';
      case 'twitch':
        return 'bg-purple-600';
      case 'vimeo':
        return 'bg-blue-500';
      default:
        return 'bg-gray-600';
    }
  };

  return (
    <div className="mt-2 max-w-lg rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
      {/* Video Player or Thumbnail */}
      <div className="relative aspect-video bg-black">
        {!isPlaying ? (
          <>
            {/* Thumbnail */}
            {metadata.thumbnail && (
              <img
                src={metadata.thumbnail}
                alt={metadata.title || 'Video thumbnail'}
                className="w-full h-full object-cover"
                onLoad={() => setIsLoaded(true)}
              />
            )}

            {/* Play Button Overlay */}
            <button
              onClick={handlePlay}
              className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 hover:bg-opacity-40 transition-all group"
              aria-label="Play video"
            >
              <div className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                <Play className="w-8 h-8 text-white ml-1" fill="white" />
              </div>
            </button>

            {/* Duration Badge */}
            {metadata.duration && (
              <div className="absolute bottom-2 right-2 px-2 py-1 bg-black bg-opacity-80 text-white text-xs font-semibold rounded">
                {formatDuration(metadata.duration)}
              </div>
            )}

            {/* Platform Badge */}
            <div className={`absolute top-2 left-2 px-2 py-1 ${getPlatformColor()} text-white text-xs font-semibold rounded`}>
              {getPlatformName()}
            </div>
          </>
        ) : (
          /* Embedded Player */
          <iframe
            src={metadata.embedUrl}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={metadata.title || 'Video player'}
          />
        )}
      </div>

      {/* Video Info */}
      {(metadata.title || metadata.author) && (
        <div className="p-3">
          {metadata.title && (
            <h4 className="font-semibold text-gray-900 dark:text-white text-sm line-clamp-2 mb-1">
              {metadata.title}
            </h4>
          )}

          <div className="flex items-center justify-between">
            {metadata.author && (
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {metadata.author}
              </p>
            )}

            <a
              href={metadata.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline"
            >
              <span>Watch on {getPlatformName()}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

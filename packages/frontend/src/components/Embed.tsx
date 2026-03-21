interface EmbedData {
  type: 'link' | 'image' | 'video';
  url: string;
  title?: string;
  description?: string;
  image?: string;
  siteName?: string;
  favicon?: string;
}

interface EmbedProps {
  embed: EmbedData;
}

export function Embed({ embed }: EmbedProps) {
  if (embed.type === 'image' && embed.image) {
    return (
      <div className="mt-2 max-w-md">
        <a href={embed.url} target="_blank" rel="noopener noreferrer">
          <img
            src={embed.image}
            alt={embed.title || 'Image'}
            className="rounded border border-gray-700 max-h-96 object-contain hover:opacity-90 transition-opacity"
            loading="lazy"
          />
        </a>
      </div>
    );
  }

  return (
    <a
      href={embed.url}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-2 block max-w-md border-l-4 border-indigo-500 bg-gray-800/50 rounded overflow-hidden hover:bg-gray-800 transition-colors"
    >
      <div className="p-3">
        {embed.siteName && (
          <div className="flex items-center gap-2 mb-2">
            {embed.favicon && (
              <img src={embed.favicon} alt="" className="w-4 h-4" />
            )}
            <span className="text-xs text-gray-400">{embed.siteName}</span>
          </div>
        )}
        {embed.title && (
          <div className="font-semibold text-indigo-400 mb-1 line-clamp-2">
            {embed.title}
          </div>
        )}
        {embed.description && (
          <div className="text-sm text-gray-300 line-clamp-3">
            {embed.description}
          </div>
        )}
        {embed.image && embed.type !== 'image' && (
          <img
            src={embed.image}
            alt={embed.title || 'Preview'}
            className="mt-2 rounded max-h-48 object-cover w-full"
            loading="lazy"
          />
        )}
      </div>
    </a>
  );
}

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import 'highlight.js/styles/github-dark.css';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  className = '',
}) => {
  // Detect standalone image URLs and convert to markdown image syntax
  const detectImageUrls = (text: string): string => {
    // Match URLs that end with image extensions
    const imageUrlRegex = /^(https?:\/\/[^\s]+\.(?:gif|png|jpg|jpeg|webp))$/gim;
    return text.replace(imageUrlRegex, '![]($1)');
  };

  // Process spoilers ||text||
  const processedContent = content.replace(
    /\|\|(.*?)\|\|/g,
    '<span class="spoiler">$1</span>'
  );

  // Detect and convert image URLs
  const finalContent = detectImageUrls(processedContent);

  return (
    <div className={`markdown-content ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight, rehypeRaw]}
        components={{
          // Custom link rendering with security
          a: ({ node, ...props }) => (
            <a
              {...props}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:text-blue-600 underline"
            />
          ),
          // Custom image rendering
          img: ({ node, ...props }) => (
            <img
              {...props}
              className="max-w-full max-h-96 rounded mt-2 object-contain"
              loading="lazy"
              alt={props.alt || 'Image'}
            />
          ),
          // Custom code block rendering
          code: ({ node, className, children, ...props }: any) => {
            const isInline = !className;
            return isInline ? (
              <code
                className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-sm font-mono"
                {...props}
              >
                {children}
              </code>
            ) : (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
          // Custom blockquote styling
          blockquote: ({ node, ...props }) => (
            <blockquote
              className="border-l-4 border-gray-300 dark:border-gray-600 pl-4 italic text-gray-700 dark:text-gray-300 my-2"
              {...props}
            />
          ),
          // Custom table styling
          table: ({ node, ...props }) => (
            <div className="overflow-x-auto my-4">
              <table
                className="min-w-full border border-gray-300 dark:border-gray-600"
                {...props}
              />
            </div>
          ),
          th: ({ node, ...props }) => (
            <th
              className="border border-gray-300 dark:border-gray-600 px-4 py-2 bg-gray-100 dark:bg-gray-700 font-semibold"
              {...props}
            />
          ),
          td: ({ node, ...props }) => (
            <td
              className="border border-gray-300 dark:border-gray-600 px-4 py-2"
              {...props}
            />
          ),
        }}
      >
        {finalContent}
      </ReactMarkdown>
    </div>
  );
};

/**
 * Skip links for keyboard navigation
 * Allows users to skip to main content areas
 */
export function SkipLinks() {
  return (
    <div className="sr-only focus:not-sr-only">
      <a
        href="#main-content"
        className="fixed top-0 left-0 z-50 bg-indigo-600 text-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-white"
      >
        Skip to main content
      </a>
      <a
        href="#channel-list"
        className="fixed top-0 left-0 z-50 bg-indigo-600 text-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-white"
      >
        Skip to channel list
      </a>
      <a
        href="#message-input"
        className="fixed top-0 left-0 z-50 bg-indigo-600 text-white px-4 py-2 focus:outline-none focus:ring-2 focus:ring-white"
      >
        Skip to message input
      </a>
    </div>
  );
}

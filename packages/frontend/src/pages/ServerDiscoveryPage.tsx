import { useEffect, useState } from 'react';
import { useDiscoveryStore } from '../stores/discoveryStore';
import { ServerPreview } from '../components/ServerPreview';
import Modal from '../components/Modal';

export function ServerDiscoveryPage() {
  const {
    servers,
    trendingServers,
    categories,
    currentServer,
    isLoading,
    pagination,
    filters,
    fetchServers,
    fetchTrending,
    fetchCategories,
    fetchServerPreview,
    setFilters,
    setPage,
  } = useDiscoveryStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    fetchServers();
    fetchTrending();
    fetchCategories();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters({ search: searchQuery });
  };

  const handleCategoryFilter = (category: string) => {
    setFilters({ category: filters.category === category ? undefined : category });
  };

  const handleVerifiedFilter = () => {
    setFilters({ verified: !filters.verified });
  };

  const handleServerClick = async (serverId: string) => {
    await fetchServerPreview(serverId);
    setShowPreview(true);
  };

  return (
    <div className="flex h-screen bg-background-primary">
      {/* Sidebar */}
      <div className="w-64 bg-background-secondary p-4 overflow-y-auto">
        <h2 className="text-xl font-bold text-text-primary mb-4">Categories</h2>

        <button
          onClick={() => setFilters({ category: undefined })}
          className={`w-full text-left px-3 py-2 rounded-lg mb-1 transition-colors ${
            !filters.category
              ? 'bg-primary-500 text-white'
              : 'text-text-secondary hover:bg-background-tertiary'
          }`}
        >
          All Categories
        </button>

        {categories.map((cat) => (
          <button
            key={cat.name}
            onClick={() => handleCategoryFilter(cat.name)}
            className={`w-full text-left px-3 py-2 rounded-lg mb-1 transition-colors flex justify-between items-center ${
              filters.category === cat.name
                ? 'bg-primary-500 text-white'
                : 'text-text-secondary hover:bg-background-tertiary'
            }`}
          >
            <span>{cat.name}</span>
            <span className="text-xs">{cat.count}</span>
          </button>
        ))}

        <div className="mt-6 pt-6 border-t border-background-tertiary">
          <button
            onClick={handleVerifiedFilter}
            className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
              filters.verified
                ? 'bg-primary-500 text-white'
                : 'text-text-secondary hover:bg-background-tertiary'
            }`}
          >
            ✓ Verified Only
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-6">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-text-primary mb-2">
              Discover Servers
            </h1>
            <p className="text-text-secondary">
              Find and join communities that match your interests
            </p>
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="mb-8">
            <div className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search servers..."
                className="flex-1 px-4 py-3 bg-background-secondary text-text-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-lg font-semibold transition-colors"
              >
                Search
              </button>
            </div>
          </form>

          {/* Trending Section */}
          {trendingServers.length > 0 && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-text-primary mb-4">
                🔥 Trending Servers
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {trendingServers.slice(0, 6).map((server) => (
                  <ServerCard
                    key={server.id}
                    server={server}
                    onClick={() => handleServerClick(server.serverId)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* All Servers */}
          <div>
            <h2 className="text-2xl font-bold text-text-primary mb-4">
              {filters.category ? `${filters.category} Servers` : 'All Servers'}
            </h2>

            {isLoading ? (
              <div className="text-center py-12 text-text-secondary">
                Loading servers...
              </div>
            ) : servers.length === 0 ? (
              <div className="text-center py-12 text-text-secondary">
                No servers found
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                  {servers.map((server) => (
                    <ServerCard
                      key={server.id}
                      server={server}
                      onClick={() => handleServerClick(server.serverId)}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => setPage(pagination.page - 1)}
                      disabled={pagination.page === 1}
                      className="px-4 py-2 bg-background-secondary hover:bg-background-tertiary text-text-primary rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <span className="px-4 py-2 text-text-secondary">
                      Page {pagination.page} of {pagination.pages}
                    </span>
                    <button
                      onClick={() => setPage(pagination.page + 1)}
                      disabled={pagination.page === pagination.pages}
                      className="px-4 py-2 bg-background-secondary hover:bg-background-tertiary text-text-primary rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {currentServer && (
        <Modal
          isOpen={showPreview}
          onClose={() => setShowPreview(false)}
          title=""
        >
          <ServerPreview server={currentServer} onClose={() => setShowPreview(false)} />
        </Modal>
      )}
    </div>
  );
}

interface ServerCardProps {
  server: any;
  onClick: () => void;
}

function ServerCard({ server, onClick }: ServerCardProps) {
  return (
    <button
      onClick={onClick}
      className="bg-background-secondary hover:bg-background-tertiary rounded-lg p-4 text-left transition-colors"
    >
      <div className="flex items-start gap-3 mb-3">
        {server.server.icon ? (
          <img
            src={server.server.icon}
            alt={server.server.name}
            className="w-12 h-12 rounded-full"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-primary-500 flex items-center justify-center text-lg font-bold text-white">
            {server.server.name[0].toUpperCase()}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 mb-1">
            <h3 className="font-semibold text-text-primary truncate">
              {server.server.name}
            </h3>
            {server.verified && (
              <span className="text-primary-500 text-sm">✓</span>
            )}
          </div>
          <p className="text-sm text-text-secondary">
            {server.memberCount} members
          </p>
        </div>
      </div>

      <p className="text-sm text-text-secondary line-clamp-2 mb-3">
        {server.description}
      </p>

      <div className="flex flex-wrap gap-1">
        {server.tags.slice(0, 3).map((tag: string) => (
          <span
            key={tag}
            className="px-2 py-1 bg-background-tertiary text-text-secondary text-xs rounded"
          >
            {tag}
          </span>
        ))}
        {server.tags.length > 3 && (
          <span className="px-2 py-1 text-text-secondary text-xs">
            +{server.tags.length - 3}
          </span>
        )}
      </div>
    </button>
  );
}

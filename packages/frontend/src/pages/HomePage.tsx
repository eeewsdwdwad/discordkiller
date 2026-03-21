import { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { Badge } from '../components';

export default function HomePage() {
  const { user, logout, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <div className="flex h-screen">
      {/* Server Sidebar */}
      <div className="w-[72px] bg-background-tertiary flex flex-col items-center py-3 space-y-2">
        <div className="w-12 h-12 rounded-full bg-primary-600 flex items-center justify-center text-white font-semibold cursor-pointer hover:rounded-2xl transition-all duration-200">
          N
        </div>
        <div className="w-12 h-0.5 bg-background-hover rounded-full" />
      </div>

      {/* Channel Sidebar */}
      <div className="w-60 bg-background-secondary flex flex-col">
        <div className="h-12 px-4 flex items-center border-b border-border-secondary shadow-sm">
          <h2 className="font-semibold text-text-primary">NEXUS</h2>
        </div>
        <div className="flex-1 p-2 overflow-y-auto">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-text-muted px-2 mb-1">
            <span>Text Channels</span>
          </div>
          <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-text-secondary hover:bg-background-hover hover:text-text-primary cursor-pointer transition-default">
            <span className="text-text-muted">#</span>
            <span className="font-medium">general</span>
          </button>
        </div>
        <div className="h-14 bg-background-tertiary px-2 flex items-center justify-between border-t border-border-secondary">
          <div className="flex items-center space-x-2 min-w-0">
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-semibold">
                {user?.username[0].toUpperCase()}
              </div>
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-success-500 rounded-full border-2 border-background-tertiary" />
            </div>
            <div className="text-sm min-w-0 flex-1">
              <div className="text-text-primary font-medium truncate">{user?.username}</div>
              <Badge variant="success" size="sm">Online</Badge>
            </div>
          </div>
          <button
            onClick={logout}
            className="text-text-muted hover:text-text-primary transition-default p-1"
            title="Logout"
            aria-label="Logout"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col bg-background-primary">
        <div className="h-12 px-4 flex items-center border-b border-border-secondary shadow-sm">
          <span className="text-text-muted mr-2">#</span>
          <span className="font-semibold text-text-primary">general</span>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <div className="text-text-secondary text-center py-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-background-secondary border border-border-secondary mb-4">
              <span className="text-3xl">👋</span>
            </div>
            <h3 className="text-xl font-semibold text-text-primary mb-2">Welcome to #general</h3>
            <p className="text-text-muted">This is the beginning of the #general channel.</p>
          </div>
        </div>
        <div className="p-4">
          <input
            type="text"
            placeholder="Message #general"
            className="w-full rounded-md bg-background-secondary border border-border-secondary px-4 py-3 text-text-primary placeholder-text-muted focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 transition-default"
          />
        </div>
      </div>
    </div>
  );
}

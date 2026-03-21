import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useServerStore } from '../stores/serverStore';
import { useChannelStore } from '../stores/channelStore';
import { useAuthStore } from '../stores/authStore';

export interface QuickSwitcherItem {
  id: string;
  type: 'server' | 'channel' | 'dm' | 'action';
  title: string;
  subtitle?: string;
  icon?: string;
  action: () => void;
}

interface RecentItem {
  id: string;
  type: string;
  timestamp: number;
}

const RECENT_ITEMS_KEY = 'nexus_recent_items';
const MAX_RECENT_ITEMS = 5;

export const useQuickSwitcher = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentItems, setRecentItems] = useState<RecentItem[]>([]);

  const navigate = useNavigate();
  const { servers, currentServer, setCurrentServer } = useServerStore();
  const { channels, setCurrentChannel } = useChannelStore();
  const { user } = useAuthStore();

  // Load recent items from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(RECENT_ITEMS_KEY);
    if (stored) {
      try {
        setRecentItems(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse recent items:', e);
      }
    }
  }, []);

  // Save recent item
  const addRecentItem = useCallback((id: string, type: string) => {
    setRecentItems((prev) => {
      const filtered = prev.filter((item) => !(item.id === id && item.type === type));
      const updated = [{ id, type, timestamp: Date.now() }, ...filtered].slice(0, MAX_RECENT_ITEMS);
      localStorage.setItem(RECENT_ITEMS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Define actions
  const actions: QuickSwitcherItem[] = useMemo(() => [
    {
      id: 'create-server',
      type: 'action',
      title: 'Create Server',
      subtitle: 'Start a new community',
      icon: '➕',
      action: () => {
        // This would trigger create server modal
        navigate('/');
        // TODO: Trigger create server modal
      },
    },
    {
      id: 'join-server',
      type: 'action',
      title: 'Join Server',
      subtitle: 'Enter an invite code',
      icon: '🔗',
      action: () => {
        navigate('/');
      },
    },
    {
      id: 'discover-servers',
      type: 'action',
      title: 'Discover Servers',
      subtitle: 'Browse public servers',
      icon: '🔍',
      action: () => {
        navigate('/discovery');
      },
    },
    {
      id: 'friends',
      type: 'action',
      title: 'Friends',
      subtitle: 'Manage your friends',
      icon: '👥',
      action: () => {
        navigate('/friends');
      },
    },
    {
      id: 'profiles',
      type: 'action',
      title: 'User Profiles',
      subtitle: 'Browse user profiles',
      icon: '👤',
      action: () => {
        navigate('/profiles');
      },
    },
  ], [navigate]);

  // Build all searchable items
  const allItems: QuickSwitcherItem[] = useMemo(() => {
    const items: QuickSwitcherItem[] = [];

    // Add servers
    servers.forEach((server) => {
      items.push({
        id: server.id,
        type: 'server',
        title: server.name,
        subtitle: 'Server',
        icon: server.icon || '🖥️',
        action: () => {
          setCurrentServer(server);
          navigate('/');
          addRecentItem(server.id, 'server');
        },
      });
    });

    // Add channels (only if we have a current server)
    if (currentServer) {
      channels.forEach((channel) => {
        items.push({
          id: channel.id,
          type: 'channel',
          title: channel.name,
          subtitle: `${currentServer.name} • ${channel.type === 'TEXT' ? 'Text' : 'Voice'} Channel`,
          icon: channel.type === 'TEXT' ? '#' : '🔊',
          action: () => {
            setCurrentChannel(channel);
            navigate('/');
            addRecentItem(channel.id, 'channel');
          },
        });
      });
    }

    // Add actions
    items.push(...actions);

    return items;
  }, [servers, channels, currentServer, actions, setCurrentServer, setCurrentChannel, navigate, addRecentItem]);

  // Fuzzy search implementation
  const fuzzyMatch = (text: string, query: string): number => {
    const lowerText = text.toLowerCase();
    const lowerQuery = query.toLowerCase();

    if (lowerText.includes(lowerQuery)) {
      return 100 - lowerText.indexOf(lowerQuery);
    }

    let score = 0;
    let queryIndex = 0;

    for (let i = 0; i < lowerText.length && queryIndex < lowerQuery.length; i++) {
      if (lowerText[i] === lowerQuery[queryIndex]) {
        score += 1;
        queryIndex++;
      }
    }

    return queryIndex === lowerQuery.length ? score : 0;
  };

  // Filter and sort items based on query
  const filteredItems = useMemo(() => {
    if (!query.trim()) {
      // Show recent items when no query
      const recentItemsData = recentItems
        .map((recent) => allItems.find((item) => item.id === recent.id && item.type === recent.type))
        .filter((item): item is QuickSwitcherItem => item !== undefined);

      return recentItemsData.length > 0 ? recentItemsData : allItems.slice(0, 10);
    }

    const scored = allItems
      .map((item) => ({
        item,
        score: Math.max(
          fuzzyMatch(item.title, query),
          item.subtitle ? fuzzyMatch(item.subtitle, query) : 0
        ),
      }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score);

    return scored.map(({ item }) => item);
  }, [query, allItems, recentItems]);

  // Group items by type
  const groupedItems = useMemo(() => {
    const groups: Record<string, QuickSwitcherItem[]> = {
      server: [],
      channel: [],
      dm: [],
      action: [],
    };

    filteredItems.forEach((item) => {
      groups[item.type].push(item);
    });

    return groups;
  }, [filteredItems]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filteredItems.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          filteredItems[selectedIndex].action();
          close();
        }
        break;
      case 'Escape':
        e.preventDefault();
        close();
        break;
    }
  }, [isOpen, filteredItems, selectedIndex]);

  // Global keyboard shortcut (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Handle keyboard navigation when open
  useEffect(() => {
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, handleKeyDown]);

  // Reset selected index when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const open = useCallback(() => {
    setIsOpen(true);
    setQuery('');
    setSelectedIndex(0);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    setQuery('');
    setSelectedIndex(0);
  }, []);

  return {
    isOpen,
    query,
    setQuery,
    selectedIndex,
    filteredItems,
    groupedItems,
    open,
    close,
  };
};

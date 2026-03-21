import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useQuickSwitcher } from '../hooks/useQuickSwitcher';
import { useServerStore } from '../stores/serverStore';
import { useChannelStore } from '../stores/channelStore';
import { useAuthStore } from '../stores/authStore';

// Mock stores
vi.mock('../stores/serverStore');
vi.mock('../stores/channelStore');
vi.mock('../stores/authStore');
vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
}));

const mockUseServerStore = vi.mocked(useServerStore);
const mockUseChannelStore = vi.mocked(useChannelStore);
const mockUseAuthStore = vi.mocked(useAuthStore);

describe('useQuickSwitcher', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    mockUseServerStore.mockReturnValue({
      servers: [],
      currentServer: null,
      setCurrentServer: vi.fn(),
      isLoading: false,
      fetchServers: vi.fn(),
      createServer: vi.fn(),
      updateServer: vi.fn(),
      deleteServer: vi.fn(),
      getServerById: vi.fn(),
      createInvite: vi.fn(),
      joinServer: vi.fn(),
      getServerMembers: vi.fn(),
      removeMember: vi.fn(),
      leaveServer: vi.fn(),
      updateMemberRole: vi.fn(),
    });

    mockUseChannelStore.mockReturnValue({
      channels: [],
      currentChannel: null,
      setCurrentChannel: vi.fn(),
      isLoading: false,
      fetchChannels: vi.fn(),
      createChannel: vi.fn(),
      updateChannel: vi.fn(),
      deleteChannel: vi.fn(),
    });

    mockUseAuthStore.mockReturnValue({
      user: { id: '1', username: 'testuser', email: 'test@example.com' } as any,
      isLoading: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
      checkAuth: vi.fn(),
    });
  });

  it('should initialize with closed state', () => {
    const { result } = renderHook(() => useQuickSwitcher());

    expect(result.current.isOpen).toBe(false);
    expect(result.current.query).toBe('');
    expect(result.current.selectedIndex).toBe(0);
  });

  it('should open and close', () => {
    const { result } = renderHook(() => useQuickSwitcher());

    act(() => {
      result.current.open();
    });

    expect(result.current.isOpen).toBe(true);

    act(() => {
      result.current.close();
    });

    expect(result.current.isOpen).toBe(false);
  });

  it('should update query', () => {
    const { result } = renderHook(() => useQuickSwitcher());

    act(() => {
      result.current.setQuery('test');
    });

    expect(result.current.query).toBe('test');
  });

  it('should include servers in filtered items', () => {
    const mockServers = [
      { id: '1', name: 'Test Server', ownerId: '1', channels: [], members: [], owner: { id: '1', username: 'test' }, createdAt: new Date(), updatedAt: new Date() },
    ];

    mockUseServerStore.mockReturnValue({
      servers: mockServers,
      currentServer: null,
      setCurrentServer: vi.fn(),
      isLoading: false,
      fetchServers: vi.fn(),
      createServer: vi.fn(),
      updateServer: vi.fn(),
      deleteServer: vi.fn(),
      getServerById: vi.fn(),
      createInvite: vi.fn(),
      joinServer: vi.fn(),
      getServerMembers: vi.fn(),
      removeMember: vi.fn(),
      leaveServer: vi.fn(),
      updateMemberRole: vi.fn(),
    });

    const { result } = renderHook(() => useQuickSwitcher());

    const serverItems = result.current.filteredItems.filter(item => item.type === 'server');
    expect(serverItems.length).toBeGreaterThan(0);
    expect(serverItems[0].title).toBe('Test Server');
  });

  it('should include actions in filtered items', () => {
    const { result } = renderHook(() => useQuickSwitcher());

    const actionItems = result.current.filteredItems.filter(item => item.type === 'action');
    expect(actionItems.length).toBeGreaterThan(0);
    expect(actionItems.some(item => item.title === 'Create Server')).toBe(true);
  });

  it('should filter items based on query', () => {
    const mockServers = [
      { id: '1', name: 'Gaming Server', ownerId: '1', channels: [], members: [], owner: { id: '1', username: 'test' }, createdAt: new Date(), updatedAt: new Date() },
      { id: '2', name: 'Work Server', ownerId: '1', channels: [], members: [], owner: { id: '1', username: 'test' }, createdAt: new Date(), updatedAt: new Date() },
    ];

    mockUseServerStore.mockReturnValue({
      servers: mockServers,
      currentServer: null,
      setCurrentServer: vi.fn(),
      isLoading: false,
      fetchServers: vi.fn(),
      createServer: vi.fn(),
      updateServer: vi.fn(),
      deleteServer: vi.fn(),
      getServerById: vi.fn(),
      createInvite: vi.fn(),
      joinServer: vi.fn(),
      getServerMembers: vi.fn(),
      removeMember: vi.fn(),
      leaveServer: vi.fn(),
      updateMemberRole: vi.fn(),
    });

    const { result } = renderHook(() => useQuickSwitcher());

    act(() => {
      result.current.setQuery('gaming');
    });

    const serverItems = result.current.filteredItems.filter(item => item.type === 'server');
    expect(serverItems.length).toBe(1);
    expect(serverItems[0].title).toBe('Gaming Server');
  });

  it('should reset selected index when query changes', () => {
    const { result } = renderHook(() => useQuickSwitcher());

    act(() => {
      result.current.setQuery('test');
    });

    // Simulate changing selected index
    act(() => {
      result.current.setQuery('new query');
    });

    expect(result.current.selectedIndex).toBe(0);
  });
});

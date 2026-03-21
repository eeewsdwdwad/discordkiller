import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QuickSwitcher } from '../components/QuickSwitcher';
import { useQuickSwitcher } from '../hooks/useQuickSwitcher';

// Mock the hook
vi.mock('../hooks/useQuickSwitcher');

const mockUseQuickSwitcher = vi.mocked(useQuickSwitcher);

describe('QuickSwitcher', () => {
  const mockClose = vi.fn();
  const mockSetQuery = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should not render when closed', () => {
    mockUseQuickSwitcher.mockReturnValue({
      isOpen: false,
      query: '',
      setQuery: mockSetQuery,
      selectedIndex: 0,
      filteredItems: [],
      groupedItems: { server: [], channel: [], dm: [], action: [] },
      open: vi.fn(),
      close: mockClose,
    });

    const { container } = render(
      <BrowserRouter>
        <QuickSwitcher />
      </BrowserRouter>
    );

    expect(container.firstChild).toBeNull();
  });

  it('should render when open', () => {
    mockUseQuickSwitcher.mockReturnValue({
      isOpen: true,
      query: '',
      setQuery: mockSetQuery,
      selectedIndex: 0,
      filteredItems: [],
      groupedItems: { server: [], channel: [], dm: [], action: [] },
      open: vi.fn(),
      close: mockClose,
    });

    render(
      <BrowserRouter>
        <QuickSwitcher />
      </BrowserRouter>
    );

    expect(screen.getByPlaceholderText(/search servers, channels, or actions/i)).toBeInTheDocument();
  });

  it('should display filtered items', () => {
    const mockItems = [
      {
        id: '1',
        type: 'server' as const,
        title: 'Test Server',
        subtitle: 'Server',
        action: vi.fn(),
      },
      {
        id: '2',
        type: 'action' as const,
        title: 'Create Server',
        subtitle: 'Start a new community',
        action: vi.fn(),
      },
    ];

    mockUseQuickSwitcher.mockReturnValue({
      isOpen: true,
      query: 'test',
      setQuery: mockSetQuery,
      selectedIndex: 0,
      filteredItems: mockItems,
      groupedItems: {
        server: [mockItems[0]],
        channel: [],
        dm: [],
        action: [mockItems[1]],
      },
      open: vi.fn(),
      close: mockClose,
    });

    render(
      <BrowserRouter>
        <QuickSwitcher />
      </BrowserRouter>
    );

    expect(screen.getByText('Test Server')).toBeInTheDocument();
    expect(screen.getByText('Create Server')).toBeInTheDocument();
  });

  it('should call action and close when item is clicked', async () => {
    const mockAction = vi.fn();
    const mockItems = [
      {
        id: '1',
        type: 'server' as const,
        title: 'Test Server',
        action: mockAction,
      },
    ];

    mockUseQuickSwitcher.mockReturnValue({
      isOpen: true,
      query: '',
      setQuery: mockSetQuery,
      selectedIndex: 0,
      filteredItems: mockItems,
      groupedItems: { server: mockItems, channel: [], dm: [], action: [] },
      open: vi.fn(),
      close: mockClose,
    });

    render(
      <BrowserRouter>
        <QuickSwitcher />
      </BrowserRouter>
    );

    const button = screen.getByText('Test Server').closest('button');
    expect(button).toBeInTheDocument();

    if (button) {
      fireEvent.click(button);
    }

    await waitFor(() => {
      expect(mockAction).toHaveBeenCalled();
      expect(mockClose).toHaveBeenCalled();
    });
  });

  it('should show "No results found" when no items match', () => {
    mockUseQuickSwitcher.mockReturnValue({
      isOpen: true,
      query: 'nonexistent',
      setQuery: mockSetQuery,
      selectedIndex: 0,
      filteredItems: [],
      groupedItems: { server: [], channel: [], dm: [], action: [] },
      open: vi.fn(),
      close: mockClose,
    });

    render(
      <BrowserRouter>
        <QuickSwitcher />
      </BrowserRouter>
    );

    expect(screen.getByText('No results found')).toBeInTheDocument();
  });

  it('should close when backdrop is clicked', () => {
    mockUseQuickSwitcher.mockReturnValue({
      isOpen: true,
      query: '',
      setQuery: mockSetQuery,
      selectedIndex: 0,
      filteredItems: [],
      groupedItems: { server: [], channel: [], dm: [], action: [] },
      open: vi.fn(),
      close: mockClose,
    });

    render(
      <BrowserRouter>
        <QuickSwitcher />
      </BrowserRouter>
    );

    const backdrop = document.querySelector('.bg-black\\/70');
    expect(backdrop).toBeInTheDocument();

    if (backdrop) {
      fireEvent.click(backdrop);
    }

    expect(mockClose).toHaveBeenCalled();
  });
});

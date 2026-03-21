import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ShortcutsHelpModal } from '../components/ShortcutsHelpModal';
import { useShortcutsStore } from '../stores/shortcutsStore';

vi.mock('../stores/shortcutsStore');

describe('ShortcutsHelpModal', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useShortcutsStore as any).mockReturnValue({
      shortcuts: [
        {
          id: 'quick-switcher',
          key: 'k',
          ctrl: true,
          description: 'Open Quick Switcher',
          category: 'global',
          action: 'quick-switcher',
        },
        {
          id: 'show-shortcuts',
          key: '/',
          ctrl: true,
          description: 'Show keyboard shortcuts',
          category: 'global',
          action: 'show-shortcuts',
        },
      ],
      isEnabled: true,
      toggleShortcuts: vi.fn(),
    });
  });

  it('should render when open', () => {
    render(<ShortcutsHelpModal isOpen={true} onClose={mockOnClose} />);
    expect(screen.getByText('Keyboard Shortcuts')).toBeInTheDocument();
  });

  it('should not render when closed', () => {
    render(<ShortcutsHelpModal isOpen={false} onClose={mockOnClose} />);
    expect(screen.queryByText('Keyboard Shortcuts')).not.toBeInTheDocument();
  });

  it('should display shortcuts', () => {
    render(<ShortcutsHelpModal isOpen={true} onClose={mockOnClose} />);
    expect(screen.getByText('Open Quick Switcher')).toBeInTheDocument();
    expect(screen.getByText('Show keyboard shortcuts')).toBeInTheDocument();
  });

  it('should filter shortcuts by search query', () => {
    render(<ShortcutsHelpModal isOpen={true} onClose={mockOnClose} />);

    const searchInput = screen.getByPlaceholderText('Search shortcuts...');
    fireEvent.change(searchInput, { target: { value: 'quick' } });

    expect(screen.getByText('Open Quick Switcher')).toBeInTheDocument();
    expect(screen.queryByText('Show keyboard shortcuts')).not.toBeInTheDocument();
  });

  it('should toggle shortcuts enabled state', () => {
    const mockToggle = vi.fn();
    (useShortcutsStore as any).mockReturnValue({
      shortcuts: [],
      isEnabled: true,
      toggleShortcuts: mockToggle,
    });

    render(<ShortcutsHelpModal isOpen={true} onClose={mockOnClose} />);

    // Open settings
    const settingsButton = screen.getByTitle('Settings');
    fireEvent.click(settingsButton);

    // Toggle checkbox
    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);

    expect(mockToggle).toHaveBeenCalledWith(false);
  });
});

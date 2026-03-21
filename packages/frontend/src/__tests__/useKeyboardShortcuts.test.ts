import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useKeyboardShortcuts, formatShortcut } from '../hooks/useKeyboardShortcuts';
import { useShortcutsStore } from '../stores/shortcutsStore';
import { KeyboardShortcut } from '../types/shortcuts';
import type { Mock } from 'vitest';

describe('useKeyboardShortcuts', () => {
  let handlers: Record<string, Mock>;

  beforeEach(() => {
    handlers = {
      'quick-switcher': vi.fn(),
      'show-shortcuts': vi.fn(),
      'search-channel': vi.fn(),
    };

    // Reset shortcuts store
    useShortcutsStore.setState({
      isEnabled: true,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should trigger handler on matching shortcut', () => {
    renderHook(() => useKeyboardShortcuts(handlers));

    const event = new KeyboardEvent('keydown', {
      key: 'k',
      ctrlKey: true,
      bubbles: true,
    });

    act(() => {
      document.dispatchEvent(event);
    });

    expect(handlers['quick-switcher']).toHaveBeenCalled();
  });

  it('should not trigger handler when shortcuts are disabled', () => {
    useShortcutsStore.setState({ isEnabled: false });

    renderHook(() => useKeyboardShortcuts(handlers));

    const event = new KeyboardEvent('keydown', {
      key: 'k',
      ctrlKey: true,
      bubbles: true,
    });

    act(() => {
      document.dispatchEvent(event);
    });

    expect(handlers['quick-switcher']).not.toHaveBeenCalled();
  });

  it('should not trigger handler when hook is disabled', () => {
    renderHook(() => useKeyboardShortcuts(handlers, { enabled: false }));

    const event = new KeyboardEvent('keydown', {
      key: 'k',
      ctrlKey: true,
      bubbles: true,
    });

    act(() => {
      document.dispatchEvent(event);
    });

    expect(handlers['quick-switcher']).not.toHaveBeenCalled();
  });

  it('should respect context filtering', () => {
    renderHook(() => useKeyboardShortcuts(handlers, { context: 'message-input' }));

    const event = new KeyboardEvent('keydown', {
      key: 'k',
      ctrlKey: true,
      bubbles: true,
    });

    act(() => {
      document.dispatchEvent(event);
    });

    // quick-switcher has context 'any', so it should still trigger
    expect(handlers['quick-switcher']).toHaveBeenCalled();
  });

  it('should prevent default when handler is triggered', () => {
    renderHook(() => useKeyboardShortcuts(handlers));

    const event = new KeyboardEvent('keydown', {
      key: 'k',
      ctrlKey: true,
      bubbles: true,
    });

    const preventDefaultSpy = vi.spyOn(event, 'preventDefault');

    act(() => {
      document.dispatchEvent(event);
    });

    expect(preventDefaultSpy).toHaveBeenCalled();
  });
});

describe('formatShortcut', () => {
  it('should format shortcut with ctrl key', () => {
    const shortcut: KeyboardShortcut = {
      id: 'test',
      key: 'k',
      ctrl: true,
      description: 'Test',
      category: 'global',
      action: 'quick-switcher',
    };

    expect(formatShortcut(shortcut)).toBe('Ctrl + K');
  });

  it('should format shortcut with multiple modifiers', () => {
    const shortcut: KeyboardShortcut = {
      id: 'test',
      key: 'a',
      ctrl: true,
      shift: true,
      description: 'Test',
      category: 'global',
      action: 'mark-all-read',
    };

    expect(formatShortcut(shortcut)).toBe('Ctrl + Shift + A');
  });

  it('should format special keys correctly', () => {
    const shortcut: KeyboardShortcut = {
      id: 'test',
      key: 'Escape',
      description: 'Test',
      category: 'global',
      action: 'close-modal',
    };

    expect(formatShortcut(shortcut)).toBe('Escape');
  });

  it('should format space key correctly', () => {
    const shortcut: KeyboardShortcut = {
      id: 'test',
      key: ' ',
      description: 'Test',
      category: 'global',
      action: 'quick-switcher',
    };

    expect(formatShortcut(shortcut)).toBe('Space');
  });
});

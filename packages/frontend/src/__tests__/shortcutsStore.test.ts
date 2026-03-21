import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useShortcutsStore } from '../stores/shortcutsStore';
import { DEFAULT_SHORTCUTS } from '../config/shortcuts';

describe('shortcutsStore', () => {
  beforeEach(() => {
    // Reset store to initial state
    useShortcutsStore.setState({
      shortcuts: DEFAULT_SHORTCUTS,
      customShortcuts: {},
      isEnabled: true,
    });
  });

  it('should initialize with default shortcuts', () => {
    const { result } = renderHook(() => useShortcutsStore());
    expect(result.current.shortcuts).toEqual(DEFAULT_SHORTCUTS);
    expect(result.current.isEnabled).toBe(true);
  });

  it('should update a shortcut', () => {
    const { result } = renderHook(() => useShortcutsStore());

    act(() => {
      result.current.updateShortcut('quick-switcher', { key: 'p' });
    });

    const updatedShortcut = result.current.shortcuts.find(
      (s) => s.id === 'quick-switcher'
    );
    expect(updatedShortcut?.key).toBe('p');
  });

  it('should reset a shortcut to default', () => {
    const { result } = renderHook(() => useShortcutsStore());

    // First update it
    act(() => {
      result.current.updateShortcut('quick-switcher', { key: 'p' });
    });

    // Then reset it
    act(() => {
      result.current.resetShortcut('quick-switcher');
    });

    const shortcut = result.current.shortcuts.find(
      (s) => s.id === 'quick-switcher'
    );
    const defaultShortcut = DEFAULT_SHORTCUTS.find(
      (s) => s.id === 'quick-switcher'
    );
    expect(shortcut).toEqual(defaultShortcut);
  });

  it('should reset all shortcuts', () => {
    const { result } = renderHook(() => useShortcutsStore());

    // Update multiple shortcuts
    act(() => {
      result.current.updateShortcut('quick-switcher', { key: 'p' });
      result.current.updateShortcut('show-shortcuts', { key: 'h' });
    });

    // Reset all
    act(() => {
      result.current.resetAllShortcuts();
    });

    expect(result.current.shortcuts).toEqual(DEFAULT_SHORTCUTS);
    expect(result.current.customShortcuts).toEqual({});
  });

  it('should toggle shortcuts enabled state', () => {
    const { result } = renderHook(() => useShortcutsStore());

    act(() => {
      result.current.toggleShortcuts(false);
    });

    expect(result.current.isEnabled).toBe(false);

    act(() => {
      result.current.toggleShortcuts(true);
    });

    expect(result.current.isEnabled).toBe(true);
  });

  it('should get shortcut by id', () => {
    const { result } = renderHook(() => useShortcutsStore());

    const shortcut = result.current.getShortcut('quick-switcher');
    expect(shortcut?.id).toBe('quick-switcher');
  });

  it('should get shortcuts by category', () => {
    const { result } = renderHook(() => useShortcutsStore());

    const globalShortcuts = result.current.getShortcutsByCategory('global');
    expect(globalShortcuts.length).toBeGreaterThan(0);
    expect(globalShortcuts.every((s) => s.category === 'global')).toBe(true);
  });
});

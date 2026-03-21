import { useEffect, useCallback, useRef } from 'react';
import { useShortcutsStore } from '../stores/shortcutsStore';
import { KeyboardShortcut, ShortcutAction } from '../types/shortcuts';

interface UseKeyboardShortcutsOptions {
  context?: 'chat' | 'message-input' | 'any';
  enabled?: boolean;
}

type ShortcutHandler = (shortcut: KeyboardShortcut) => void | Promise<void>;

export function useKeyboardShortcuts(
  handlers: Partial<Record<ShortcutAction, ShortcutHandler>>,
  options: UseKeyboardShortcutsOptions = {}
) {
  const { context = 'any', enabled = true } = options;
  const { shortcuts, isEnabled: globalEnabled } = useShortcutsStore();
  const handlersRef = useRef(handlers);

  // Update handlers ref
  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  const matchesShortcut = useCallback(
    (event: KeyboardEvent, shortcut: KeyboardShortcut): boolean => {
      // Check if key matches
      if (event.key.toLowerCase() !== shortcut.key.toLowerCase()) {
        return false;
      }

      // Check modifiers
      if (!!shortcut.ctrl !== (event.ctrlKey || event.metaKey)) return false;
      if (!!shortcut.shift !== event.shiftKey) return false;
      if (!!shortcut.alt !== event.altKey) return false;

      // Check context
      if (shortcut.context && shortcut.context !== 'any' && shortcut.context !== context) {
        return false;
      }

      return true;
    },
    [context]
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled || !globalEnabled) return;

      // Don't trigger shortcuts when typing in inputs (except for specific shortcuts)
      const target = event.target as HTMLElement;
      const isInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable;

      for (const shortcut of shortcuts) {
        if (matchesShortcut(event, shortcut)) {
          // Allow certain shortcuts in inputs
          const allowInInput = shortcut.context === 'message-input' ||
                               shortcut.action === 'close-modal' ||
                               shortcut.action === 'show-shortcuts';

          if (isInput && !allowInInput) {
            continue;
          }

          const handler = handlersRef.current[shortcut.action as ShortcutAction];
          if (handler) {
            event.preventDefault();
            event.stopPropagation();
            handler(shortcut);
            break;
          }
        }
      }
    },
    [enabled, globalEnabled, shortcuts, matchesShortcut]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
}

export function formatShortcut(shortcut: KeyboardShortcut): string {
  const parts: string[] = [];

  if (shortcut.ctrl) parts.push('Ctrl');
  if (shortcut.shift) parts.push('Shift');
  if (shortcut.alt) parts.push('Alt');
  if (shortcut.meta) parts.push('Cmd');

  // Format key name
  let keyName = shortcut.key;
  if (keyName === ' ') keyName = 'Space';
  else if (keyName.length === 1) keyName = keyName.toUpperCase();

  parts.push(keyName);

  return parts.join(' + ');
}

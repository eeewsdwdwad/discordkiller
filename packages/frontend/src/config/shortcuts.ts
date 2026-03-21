import { KeyboardShortcut } from '../types/shortcuts';

export const DEFAULT_SHORTCUTS: KeyboardShortcut[] = [
  // Global shortcuts
  {
    id: 'quick-switcher',
    key: 'k',
    ctrl: true,
    description: 'Open Quick Switcher',
    category: 'global',
    context: 'any',
    action: 'quick-switcher',
  },
  {
    id: 'show-shortcuts',
    key: '/',
    ctrl: true,
    description: 'Show keyboard shortcuts',
    category: 'global',
    context: 'any',
    action: 'show-shortcuts',
  },
  {
    id: 'mark-all-read',
    key: 'a',
    ctrl: true,
    shift: true,
    description: 'Mark all as read',
    category: 'global',
    context: 'any',
    action: 'mark-all-read',
  },
  {
    id: 'close-modal',
    key: 'Escape',
    description: 'Close modal or cancel',
    category: 'global',
    context: 'any',
    action: 'close-modal',
  },
  {
    id: 'search-channel',
    key: 'f',
    ctrl: true,
    description: 'Search in channel',
    category: 'global',
    context: 'chat',
    action: 'search-channel',
  },

  // Navigation shortcuts
  {
    id: 'navigate-channel-up',
    key: 'ArrowUp',
    alt: true,
    description: 'Navigate to previous channel',
    category: 'navigation',
    context: 'any',
    action: 'navigate-channel-up',
  },
  {
    id: 'navigate-channel-down',
    key: 'ArrowDown',
    alt: true,
    description: 'Navigate to next channel',
    category: 'navigation',
    context: 'any',
    action: 'navigate-channel-down',
  },

  // Messaging shortcuts
  {
    id: 'send-message',
    key: 'Enter',
    ctrl: true,
    description: 'Send message',
    category: 'messaging',
    context: 'message-input',
    action: 'send-message',
  },
  {
    id: 'create-thread',
    key: 't',
    ctrl: true,
    shift: true,
    description: 'Create thread',
    category: 'messaging',
    context: 'chat',
    action: 'create-thread',
  },

  // Formatting shortcuts
  {
    id: 'format-bold',
    key: 'b',
    ctrl: true,
    description: 'Toggle bold',
    category: 'formatting',
    context: 'message-input',
    action: 'format-bold',
  },
  {
    id: 'format-italic',
    key: 'i',
    ctrl: true,
    description: 'Toggle italic',
    category: 'formatting',
    context: 'message-input',
    action: 'format-italic',
  },
  {
    id: 'format-underline',
    key: 'u',
    ctrl: true,
    description: 'Toggle underline',
    category: 'formatting',
    context: 'message-input',
    action: 'format-underline',
  },

  // Voice shortcuts
  {
    id: 'toggle-mute',
    key: 'm',
    ctrl: true,
    shift: true,
    description: 'Toggle mute',
    category: 'voice',
    context: 'any',
    action: 'toggle-mute',
  },
  {
    id: 'toggle-deafen',
    key: 'd',
    ctrl: true,
    shift: true,
    description: 'Toggle deafen',
    category: 'voice',
    context: 'any',
    action: 'toggle-deafen',
  },
];

export const CATEGORY_LABELS: Record<string, string> = {
  global: 'Global',
  navigation: 'Navigation',
  messaging: 'Messaging',
  formatting: 'Text Formatting',
  voice: 'Voice',
};

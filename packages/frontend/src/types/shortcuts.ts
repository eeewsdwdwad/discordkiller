export interface KeyboardShortcut {
  id: string;
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  description: string;
  category: 'global' | 'navigation' | 'messaging' | 'formatting' | 'voice';
  context?: 'chat' | 'message-input' | 'any';
  action: string;
}

export interface ShortcutCategory {
  name: string;
  shortcuts: KeyboardShortcut[];
}

export type ShortcutAction =
  | 'quick-switcher'
  | 'show-shortcuts'
  | 'mark-all-read'
  | 'toggle-mute'
  | 'toggle-deafen'
  | 'send-message'
  | 'close-modal'
  | 'navigate-channel-up'
  | 'navigate-channel-down'
  | 'create-thread'
  | 'search-channel'
  | 'format-bold'
  | 'format-italic'
  | 'format-underline';

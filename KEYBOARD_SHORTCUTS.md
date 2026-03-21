# Keyboard Shortcuts Implementation

This document describes the comprehensive keyboard shortcuts system implemented in NEXUS.

## Overview

The keyboard shortcuts system provides:
- Global shortcuts that work anywhere in the app
- Context-specific shortcuts for different areas
- Customizable shortcuts with persistence
- Visual help modal showing all available shortcuts
- Quick switcher for fast navigation

## Architecture

### Core Components

1. **Types** (`types/shortcuts.ts`)
   - Defines the `KeyboardShortcut` interface
   - Defines shortcut actions and categories

2. **Configuration** (`config/shortcuts.ts`)
   - Contains all default shortcuts
   - Organized by category (global, navigation, messaging, formatting, voice)

3. **Store** (`stores/shortcutsStore.ts`)
   - Manages shortcuts state using Zustand
   - Persists custom shortcuts to localStorage
   - Provides methods to update, reset, and query shortcuts

4. **Hook** (`hooks/useKeyboardShortcuts.ts`)
   - Main hook for registering keyboard shortcuts
   - Handles event listening and matching
   - Supports context filtering
   - Prevents conflicts with input fields

5. **Components**
   - `ShortcutsHelpModal`: Displays all shortcuts with search
   - `QuickSwitcher`: Fast navigation between servers/channels
   - `MessageInput`: Enhanced with text formatting shortcuts

## Available Shortcuts

### Global Shortcuts
- `Ctrl+K`: Open Quick Switcher
- `Ctrl+/`: Show keyboard shortcuts help
- `Ctrl+Shift+A`: Mark all notifications as read
- `Ctrl+F`: Search in current channel
- `Escape`: Close modal or cancel action

### Navigation Shortcuts
- `Alt+Up`: Navigate to previous channel
- `Alt+Down`: Navigate to next channel

### Messaging Shortcuts
- `Ctrl+Enter`: Send message (when in input)
- `Ctrl+Shift+T`: Create thread
- `Enter`: Send message (default)

### Text Formatting Shortcuts
- `Ctrl+B`: Toggle bold formatting
- `Ctrl+I`: Toggle italic formatting
- `Ctrl+U`: Toggle underline formatting

### Voice Shortcuts
- `Ctrl+Shift+M`: Toggle mute
- `Ctrl+Shift+D`: Toggle deafen

## Usage

### Basic Usage

```typescript
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';

function MyComponent() {
  useKeyboardShortcuts({
    'quick-switcher': () => setIsOpen(true),
    'search-channel': () => openSearch(),
  });
}
```

### Context-Specific Shortcuts

```typescript
useKeyboardShortcuts({
  'format-bold': () => applyBold(),
  'format-italic': () => applyItalic(),
}, { context: 'message-input' });
```

### Conditional Shortcuts

```typescript
useKeyboardShortcuts({
  'send-message': () => handleSend(),
}, {
  context: 'message-input',
  enabled: isInputFocused
});
```

## Customization

Users can customize shortcuts through the shortcuts help modal:

1. Press `Ctrl+/` to open the shortcuts help
2. Click the settings icon
3. Toggle shortcuts on/off globally
4. (Future) Click on a shortcut to customize it

## Implementation Details

### Shortcut Matching

The system matches shortcuts by:
1. Key code (case-insensitive)
2. Modifier keys (Ctrl, Shift, Alt, Meta)
3. Context (if specified)
4. Enabled state (global and per-hook)

### Input Field Handling

By default, shortcuts are disabled when typing in input fields to prevent conflicts. Exceptions:
- Shortcuts with `context: 'message-input'`
- Global shortcuts like `Escape` and `Ctrl+/`

### Conflict Resolution

- Shortcuts are processed in order of registration
- First matching shortcut wins
- Event propagation is stopped after a match
- `preventDefault()` is called automatically

## Testing

The implementation includes comprehensive tests:

- `shortcutsStore.test.ts`: Store functionality
- `useKeyboardShortcuts.test.ts`: Hook behavior
- `ShortcutsHelpModal.test.tsx`: Modal component

Run tests with:
```bash
npm test
```

## Future Enhancements

1. **Custom Shortcut Editor**: Allow users to rebind shortcuts
2. **Shortcut Conflicts Detection**: Warn about conflicting shortcuts
3. **Import/Export**: Share shortcut configurations
4. **Profiles**: Different shortcut sets for different use cases
5. **Recording Mode**: Record new shortcuts by pressing keys
6. **Accessibility**: Better screen reader support

## Browser Compatibility

The shortcuts system works in all modern browsers:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

Note: Some shortcuts may conflict with browser defaults. Users should be aware of this limitation.

## Performance

The shortcuts system is optimized for performance:
- Single global event listener
- Efficient shortcut matching algorithm
- Minimal re-renders using Zustand
- Cleanup on unmount

## Accessibility

- All shortcuts are documented in the help modal
- Visual indicators show available shortcuts
- Keyboard-only navigation is fully supported
- Screen reader announcements for shortcut actions

# User Settings Implementation

## Overview
Comprehensive User Settings page for NEXUS matching Discord's settings interface.

## Files Created

### Main Page
- `packages/frontend/src/pages/UserSettingsPage.tsx` - Main settings page with sidebar navigation

### Settings Sections
- `packages/frontend/src/components/settings/MyAccountSection.tsx` - Account management (username, email, password, avatar)
- `packages/frontend/src/components/settings/ProfilesSection.tsx` - Profile customization (bio, custom status)
- `packages/frontend/src/components/settings/PrivacySection.tsx` - Privacy controls (DM settings, friend requests, blocked users)
- `packages/frontend/src/components/settings/AppearanceSection.tsx` - Visual customization (theme, message display, font size)
- `packages/frontend/src/components/settings/NotificationsSection.tsx` - Notification preferences (desktop, email, sound)
- `packages/frontend/src/components/settings/KeybindsSection.tsx` - Keyboard shortcuts reference
- `packages/frontend/src/components/settings/LanguageSection.tsx` - Language selection
- `packages/frontend/src/components/settings/AdvancedSection.tsx` - Advanced settings (developer mode, cache management)

## Files Modified
- `packages/frontend/src/App.tsx` - Added `/settings` route

## Features Implemented

### My Account
- Username and email editing
- Password change with validation
- Avatar upload (max 5MB)
- Success/error notifications

### Profiles
- Custom status (128 chars)
- Bio editing (500 chars)
- Character counters
- Premium banner placeholder

### Privacy & Safety
- DM permissions (everyone/friends/none)
- Friend request toggle
- Online status visibility
- Read receipts toggle
- Blocked users management

### Appearance
- Theme selection (dark/light)
- Message display density (cozy/compact)
- Font size options (small/medium/large)
- Visual previews

### Notifications
- Desktop notification permission request
- Notification type toggles (mentions, DMs, email)
- Sound settings with sound selection
- Browser permission status handling

### Keybinds
- Organized by category (Navigation, Messaging, Voice, General)
- Visual keyboard shortcut display
- Read-only reference (custom keybinds marked as coming soon)

### Language
- Language selection UI
- Currently English only (others marked as coming soon)
- Prepared for future localization

### Advanced
- Developer mode toggle
- Hardware acceleration toggle
- Cache clearing functionality
- Debug information display (version, build, API URL, user agent)

## Design Features
- Discord-like left sidebar navigation
- Smooth section transitions
- Consistent color scheme using Tailwind design tokens
- Responsive layout
- Accessibility features (ARIA labels, keyboard navigation)
- Success/error toast notifications
- Close button (top right and sidebar)

## API Integration
- Uses existing `api` instance from `lib/api`
- Integrates with `useAuthStore` for user state
- Endpoints used:
  - `PATCH /users/me` - Update profile
  - `POST /auth/change-password` - Change password
  - `POST /users/me/avatar` - Upload avatar
  - `GET /users/me/privacy` - Fetch privacy settings
  - `PATCH /users/me/privacy` - Update privacy settings
  - `GET /users/me/blocked` - Fetch blocked users
  - `DELETE /users/me/blocked/:userId` - Unblock user
  - `GET /users/me/notifications` - Fetch notification settings
  - `PATCH /users/me/notifications` - Update notification settings

## Usage
Navigate to `/settings` when authenticated to access the user settings page.

## Technical Notes
- Built with TypeScript and React
- Uses existing component library (Button, Input, Modal)
- LocalStorage for client-side preferences (theme, appearance)
- Form validation and error handling
- Responsive design with Tailwind CSS

# NEXUS Desktop Client

Tauri 2.0 desktop application for NEXUS with native system integration.

## Features

- **System Tray Integration**: Minimize to tray, quick access menu
- **Global Hotkeys**:
  - `Ctrl+Shift+T` - Push-to-Talk
  - `Ctrl+Shift+M` - Toggle Mute
  - `Ctrl+Shift+D` - Toggle Deafen
- **Native Notifications**: System-level notifications
- **Auto-Updater**: Automatic update checks and installation
- **Multi-Window Support**: Separate windows for different features
- **Hardware Acceleration**: Optimized performance
- **Start with System**: Launch on system startup (configurable)

## Prerequisites

- Rust 1.70+ (`rustup` recommended)
- Node.js 20+
- pnpm 8+
- Platform-specific dependencies:
  - **Linux**: `webkit2gtk`, `libayatana-appindicator3-dev`
  - **macOS**: Xcode Command Line Tools
  - **Windows**: WebView2 (usually pre-installed)

## Installation

### Linux (Debian/Ubuntu)
```bash
sudo apt update
sudo apt install libwebkit2gtk-4.1-dev \
  build-essential \
  curl \
  wget \
  file \
  libssl-dev \
  libayatana-appindicator3-dev \
  librsvg2-dev
```

### macOS
```bash
xcode-select --install
```

### Windows
WebView2 is included with Windows 11 and recent Windows 10 updates.

## Development

```bash
# Install dependencies
pnpm install

# Run in development mode
pnpm dev

# Build for production
pnpm build

# Build debug version
pnpm build:debug
```

## Usage in Frontend

```typescript
import { tauriAPI, isTauri, useTauriAudio } from '@nexus/desktop';

// Check if running in Tauri
if (isTauri()) {
  // Use Tauri features
}

// React hooks
function VoiceControls() {
  const { isMuted, isDeafened, toggleMute, toggleDeafen } = useTauriAudio();

  return (
    <div>
      <button onClick={toggleMute}>
        {isMuted ? 'Unmute' : 'Mute'}
      </button>
      <button onClick={toggleDeafen}>
        {isDeafened ? 'Undeafen' : 'Deafen'}
      </button>
    </div>
  );
}
```

## Configuration

Edit `src-tauri/tauri.conf.json` to customize:
- Window size and behavior
- System tray icon and menu
- Auto-updater endpoints
- Security policies
- Bundle settings

## Building for Distribution

```bash
# Build for current platform
pnpm build

# Outputs will be in src-tauri/target/release/bundle/
```

### Platform-Specific Outputs

- **Linux**: `.deb`, `.AppImage`
- **macOS**: `.dmg`, `.app`
- **Windows**: `.msi`, `.exe`

## Auto-Updater Setup

1. Generate signing keys:
```bash
pnpm tauri signer generate -- -w ~/.tauri/myapp.key
```

2. Add public key to `tauri.conf.json`:
```json
{
  "plugins": {
    "updater": {
      "pubkey": "YOUR_PUBLIC_KEY_HERE"
    }
  }
}
```

3. Sign releases:
```bash
pnpm tauri signer sign ~/.tauri/myapp.key path/to/bundle
```

## Troubleshooting

### Global Shortcuts Not Working
- Check if another application is using the same shortcuts
- Try different key combinations in `src-tauri/src/main.rs`

### System Tray Icon Not Showing
- Ensure icon files exist in `src-tauri/icons/`
- On Linux, install `libayatana-appindicator3-dev`

### Build Errors
- Update Rust: `rustup update`
- Clear cache: `cargo clean`
- Reinstall dependencies: `pnpm install --force`

## Architecture

```
packages/desktop/
├── src/                    # TypeScript API wrapper
│   ├── tauri-api.ts       # Core Tauri API
│   ├── tauri-hooks.ts     # React hooks
│   └── index.ts           # Exports
├── src-tauri/             # Rust backend
│   ├── src/
│   │   └── main.rs        # Main application logic
│   ├── icons/             # Application icons
│   ├── Cargo.toml         # Rust dependencies
│   ├── build.rs           # Build script
│   └── tauri.conf.json    # Tauri configuration
└── package.json           # Node dependencies
```

## Security

- CSP (Content Security Policy) configured
- File system access restricted to app data directory
- Shell commands limited to safe operations
- All IPC commands validated

## License

MIT

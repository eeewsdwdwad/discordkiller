# NEXUS Desktop - Quick Start

Complete Tauri 2.0 desktop client for NEXUS with native system integration.

## 🚀 Quick Start

### Prerequisites Check
```bash
./verify.sh
```

### Setup (First Time)
```bash
./setup.sh
```

### Development
```bash
pnpm dev
```

### Production Build
```bash
pnpm build
```

## 📁 Project Structure

```
packages/desktop/
├── src/                          # TypeScript API
│   ├── tauri-api.ts             # Core Tauri API wrapper
│   ├── tauri-hooks.ts           # React hooks
│   └── index.ts                 # Public exports
├── src-tauri/                   # Rust backend
│   ├── src/
│   │   └── main.rs              # Main application
│   ├── icons/                   # App icons (generate these!)
│   ├── capabilities/
│   │   └── main.json            # Permissions
│   ├── Cargo.toml               # Rust dependencies
│   ├── build.rs                 # Build script
│   └── tauri.conf.json          # Configuration
├── examples/
│   └── integration.tsx          # Usage examples
├── setup.sh                     # Setup script
├── verify.sh                    # Verification script
└── README.md                    # Full documentation
```

## ✨ Features

### System Tray
- Minimize to tray
- Quick access menu
- Mute/Deafen controls
- Show/Hide window

### Global Hotkeys
- `Ctrl+Shift+T` - Push-to-Talk
- `Ctrl+Shift+M` - Toggle Mute
- `Ctrl+Shift+D` - Toggle Deafen

### Native Notifications
- System-level notifications
- Fallback to web notifications

### Auto-Updater
- Automatic update checks
- One-click installation
- Signed releases

### Multi-Window Support
- Separate windows for different features
- Window state persistence

## 🎨 Icons (Important!)

Generate icons before building:

```bash
# Option 1: Use Tauri icon generator (recommended)
pnpm tauri icon path/to/icon-1024x1024.png

# Option 2: Manual generation (see ICONS.md)
```

## 🔧 Configuration

### Environment Variables
Copy `.env.example` to `.env` and configure:

```env
VITE_API_URL=http://localhost:3000
VITE_WS_URL=ws://localhost:3000
TAURI_DEBUG=true
```

### Tauri Config
Edit `src-tauri/tauri.conf.json` for:
- Window settings
- System tray configuration
- Auto-updater endpoints
- Security policies

## 📦 Integration with Frontend

### 1. Install Package
```bash
# In packages/frontend
pnpm add @nexus/desktop
```

### 2. Use in Components
```typescript
import { isTauri, useTauriAudio } from '@nexus/desktop';

function VoiceControls() {
  const { isMuted, toggleMute } = useTauriAudio();

  return (
    <button onClick={toggleMute}>
      {isMuted ? 'Unmute' : 'Mute'}
    </button>
  );
}
```

See `examples/integration.tsx` for complete examples.

## 🐛 Debugging

### Rust Logs
```bash
RUST_LOG=debug pnpm dev
```

### Frontend DevTools
- macOS: `Cmd+Option+I`
- Windows/Linux: `Ctrl+Shift+I`

### IPC Communication
```typescript
import { invoke } from '@tauri-apps/api/core';

invoke('command_name', { args })
  .then(console.log)
  .catch(console.error);
```

## 🏗️ Building for Distribution

### Development Build
```bash
pnpm build:debug
```

### Production Build
```bash
pnpm build
```

Outputs in `src-tauri/target/release/bundle/`:
- **Linux**: `.deb`, `.AppImage`
- **macOS**: `.dmg`, `.app`
- **Windows**: `.msi`, `.exe`

## 🔐 Code Signing

### Generate Keys
```bash
pnpm tauri signer generate -w ~/.tauri/nexus.key
```

### Sign Releases
```bash
pnpm tauri signer sign ~/.tauri/nexus.key bundle-path
```

## 📚 Documentation

- `README.md` - Full documentation
- `INTEGRATION.md` - Frontend integration guide
- `ICONS.md` - Icon requirements and generation
- `examples/integration.tsx` - Usage examples

## 🆘 Troubleshooting

### Global Shortcuts Not Working
- Check if shortcuts are in use by other apps
- Modify shortcuts in `src-tauri/src/main.rs`

### System Tray Not Showing (Linux)
```bash
sudo apt install libayatana-appindicator3-dev
```

### Build Fails
```bash
# Update Rust
rustup update

# Clean and rebuild
cd src-tauri
cargo clean
cd ..
pnpm install --force
```

## 🎯 Next Steps

1. **Generate Icons**: `pnpm tauri icon icon.png`
2. **Test Development**: `pnpm dev`
3. **Integrate with Frontend**: See `INTEGRATION.md`
4. **Configure Auto-Updater**: Add signing keys
5. **Build for Production**: `pnpm build`

## 📝 Platform-Specific Notes

### Linux
- Requires `webkit2gtk-4.1-dev`
- System tray needs `libayatana-appindicator3-dev`

### macOS
- Requires Xcode Command Line Tools
- Code signing required for distribution

### Windows
- WebView2 included in Windows 10/11
- Code signing recommended for distribution

## 🔗 Resources

- [Tauri Documentation](https://tauri.app)
- [Tauri API Reference](https://tauri.app/v2/reference/)
- [Rust Documentation](https://doc.rust-lang.org/)

---

**Status**: ✅ Ready for development

Run `./verify.sh` to check your setup!

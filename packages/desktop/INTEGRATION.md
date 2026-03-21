# Desktop Package Integration Guide

## Adding Desktop Support to Frontend

### 1. Install Desktop Package

In your frontend's `package.json`, add:

```json
{
  "dependencies": {
    "@nexus/desktop": "workspace:*"
  }
}
```

Then run:
```bash
pnpm install
```

### 2. Update Main App Component

```typescript
// src/App.tsx
import { isTauri } from '@nexus/desktop';
import { DesktopIntegration } from './components/DesktopIntegration';

function App() {
  useEffect(() => {
    if (isTauri()) {
      console.log('Running in Tauri desktop app');
    }
  }, []);

  return (
    <div className="app">
      {isTauri() && <DesktopIntegration />}
      {/* Rest of your app */}
    </div>
  );
}
```

### 3. Add Voice Controls Integration

```typescript
// src/components/VoiceChannel.tsx
import { useTauriAudio, isTauri } from '@nexus/desktop';

function VoiceChannel() {
  const desktopAudio = isTauri() ? useTauriAudio() : null;

  const handleMute = () => {
    if (desktopAudio) {
      desktopAudio.toggleMute();
    } else {
      // Web-based mute logic
    }
  };

  return (
    <button onClick={handleMute}>
      {desktopAudio?.isMuted ? 'Unmute' : 'Mute'}
    </button>
  );
}
```

### 4. Add Notification Support

```typescript
// src/hooks/useNotifications.ts
import { useTauriNotifications, isTauri } from '@nexus/desktop';

export function useNotifications() {
  const { showNotification: showTauriNotification } = useTauriNotifications();

  const showNotification = async (title: string, body: string) => {
    if (isTauri()) {
      await showTauriNotification(title, body);
    } else {
      // Web notification fallback
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body });
      }
    }
  };

  return { showNotification };
}
```

### 5. Add Settings Page

```typescript
// src/pages/Settings.tsx
import { isTauri, useTauriUpdater } from '@nexus/desktop';

function Settings() {
  const { checkForUpdates, checking } = useTauriUpdater();

  return (
    <div>
      {/* Other settings */}

      {isTauri() && (
        <section>
          <h2>Desktop Settings</h2>
          <button onClick={checkForUpdates} disabled={checking}>
            {checking ? 'Checking...' : 'Check for Updates'}
          </button>
        </section>
      )}
    </div>
  );
}
```

## Running the Desktop App

### Development Mode

```bash
# From packages/desktop
pnpm dev

# Or from project root
pnpm --filter @nexus/desktop dev
```

This will:
1. Start the frontend dev server (Vite)
2. Launch the Tauri app
3. Enable hot-reload for both frontend and Rust code

### Production Build

```bash
# From packages/desktop
pnpm build

# Outputs in src-tauri/target/release/bundle/
```

## Environment Variables

Create `.env` in `packages/desktop/`:

```env
# API endpoint
VITE_API_URL=http://localhost:3000

# WebSocket endpoint
VITE_WS_URL=ws://localhost:3000

# Enable debug mode
TAURI_DEBUG=true
```

## Debugging

### Rust Backend

```bash
# View Rust logs
RUST_LOG=debug pnpm dev
```

### Frontend

Open DevTools in the Tauri window:
- macOS: `Cmd+Option+I`
- Windows/Linux: `Ctrl+Shift+I`

### IPC Communication

```typescript
// Enable IPC logging
import { invoke } from '@tauri-apps/api/core';

invoke('command_name', { args })
  .then(result => console.log('IPC result:', result))
  .catch(error => console.error('IPC error:', error));
```

## Platform-Specific Features

### macOS

```typescript
import { platform } from '@tauri-apps/plugin-os';

if (await platform() === 'macos') {
  // macOS-specific code
}
```

### Windows

```typescript
if (await platform() === 'windows') {
  // Windows-specific code
}
```

### Linux

```typescript
if (await platform() === 'linux') {
  // Linux-specific code
}
```

## Common Issues

### Global Shortcuts Not Working

Check if shortcuts are already in use:
```rust
// src-tauri/src/main.rs
// Change shortcuts to unused combinations
let mute_shortcut = "CommandOrControl+Alt+M".parse::<Shortcut>()?;
```

### System Tray Not Showing (Linux)

Install required package:
```bash
sudo apt install libayatana-appindicator3-dev
```

### Build Fails on Windows

Ensure WebView2 is installed:
```powershell
winget install Microsoft.EdgeWebView2Runtime
```

## Testing

### Unit Tests (Rust)

```bash
cd src-tauri
cargo test
```

### Integration Tests

```typescript
// tests/desktop.test.ts
import { test, expect } from '@playwright/test';

test('desktop app launches', async ({ page }) => {
  // Test desktop-specific features
});
```

## Distribution

### Code Signing

#### macOS
```bash
# Sign the app
codesign --deep --force --verify --verbose \
  --sign "Developer ID Application: Your Name" \
  path/to/NEXUS.app
```

#### Windows
```powershell
# Sign with certificate
signtool sign /f certificate.pfx /p password /t http://timestamp.digicert.com NEXUS.exe
```

### Auto-Updater

1. Generate signing keys:
```bash
pnpm tauri signer generate -w ~/.tauri/nexus.key
```

2. Add public key to `tauri.conf.json`

3. Sign releases:
```bash
pnpm tauri signer sign ~/.tauri/nexus.key bundle-path
```

4. Upload to release server with signature files

## Performance Optimization

### Reduce Bundle Size

```toml
# Cargo.toml
[profile.release]
opt-level = "z"     # Optimize for size
lto = true          # Link-time optimization
strip = true        # Strip symbols
codegen-units = 1   # Better optimization
```

### Enable Hardware Acceleration

Already enabled by default in Tauri 2.0.

### Lazy Loading

```typescript
// Load desktop features only when needed
const desktop = await import('@nexus/desktop');
```

## Next Steps

1. Add custom window controls
2. Implement overlay mode for gaming
3. Add rich presence integration
4. Create custom protocol handlers (nexus://)
5. Add crash reporting
6. Implement analytics

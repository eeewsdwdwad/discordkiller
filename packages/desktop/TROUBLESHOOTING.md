# Troubleshooting Guide

Common issues and solutions for NEXUS Desktop.

## Installation Issues

### Rust Not Found

**Problem**: `rustc: command not found`

**Solution**:
```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source "$HOME/.cargo/env"
```

### Tauri CLI Installation Fails

**Problem**: `cargo install tauri-cli` fails

**Solution**:
```bash
# Update Rust first
rustup update

# Try installing again
cargo install tauri-cli --version "^2.0.0"

# If still fails, check for platform-specific dependencies
```

### Linux: webkit2gtk Not Found

**Problem**: `Package webkit2gtk-4.1 was not found`

**Solution**:
```bash
# Debian/Ubuntu
sudo apt-get install libwebkit2gtk-4.1-dev

# Fedora
sudo dnf install webkit2gtk4.1-devel

# Arch
sudo pacman -S webkit2gtk-4.1
```

### macOS: Xcode Command Line Tools

**Problem**: Build fails with missing developer tools

**Solution**:
```bash
xcode-select --install
```

### Windows: WebView2 Missing

**Problem**: App won't start, WebView2 error

**Solution**:
```powershell
# Install WebView2 Runtime
winget install Microsoft.EdgeWebView2Runtime
```

## Build Issues

### Build Fails with "linker error"

**Problem**: Linking fails during build

**Solution**:
```bash
# Clean and rebuild
cd src-tauri
cargo clean
cd ..
pnpm install --force
pnpm build
```

### Frontend Build Fails

**Problem**: `pnpm build` fails in frontend

**Solution**:
```bash
# Check Node version
node --version  # Should be 20+

# Clear cache and reinstall
rm -rf node_modules
pnpm install

# Build frontend separately
cd ../frontend
pnpm build
```

### Icons Missing Error

**Problem**: Build fails with "icon not found"

**Solution**:
```bash
# Generate icons from a 1024x1024 PNG
pnpm tauri icon path/to/icon.png

# Or create placeholder icons
cd src-tauri/icons
convert -size 512x512 xc:#5865F2 icon.png
pnpm tauri icon icon.png
```

### Cargo.lock Conflicts

**Problem**: Git conflicts in Cargo.lock

**Solution**:
```bash
cd src-tauri
cargo update
git add Cargo.lock
git commit -m "chore: Update Cargo.lock"
```

## Runtime Issues

### Global Shortcuts Not Working

**Problem**: Hotkeys don't trigger

**Possible Causes**:
1. Another app is using the same shortcuts
2. Permissions not granted
3. Platform-specific issues

**Solutions**:

**Check for conflicts**:
```bash
# Linux: Check existing shortcuts
gsettings list-recursively org.gnome.desktop.wm.keybindings

# macOS: Check System Preferences > Keyboard > Shortcuts
```

**Change shortcuts** in `src-tauri/src/main.rs`:
```rust
// Use different key combinations
let mute_shortcut = "CommandOrControl+Alt+M".parse::<Shortcut>()?;
```

**Grant permissions** (macOS):
- System Preferences > Security & Privacy > Accessibility
- Add NEXUS to allowed apps

### System Tray Not Showing

**Problem**: Tray icon doesn't appear

**Linux**:
```bash
# Install required package
sudo apt install libayatana-appindicator3-dev

# Rebuild
pnpm build
```

**macOS**:
- Check if "Show menu bar" is enabled in System Preferences
- Verify icon.icns exists and is valid

**Windows**:
- Check if system tray icons are hidden
- Right-click taskbar > Taskbar settings > Select which icons appear

### App Won't Start

**Problem**: Application crashes on startup

**Debug Steps**:

1. **Check logs**:
```bash
# Linux
journalctl -f | grep nexus

# macOS
log stream --predicate 'process == "NEXUS"'

# Windows
# Check Event Viewer > Application logs
```

2. **Run in debug mode**:
```bash
RUST_LOG=debug pnpm dev
```

3. **Check for missing dependencies**:
```bash
# Linux
ldd src-tauri/target/release/nexus-desktop

# macOS
otool -L src-tauri/target/release/nexus-desktop
```

### IPC Communication Fails

**Problem**: Frontend can't communicate with backend

**Debug**:
```typescript
// Enable IPC logging
import { invoke } from '@tauri-apps/api/core';

invoke('command_name', { args })
  .then(result => console.log('Success:', result))
  .catch(error => console.error('IPC Error:', error));
```

**Check**:
1. Command is registered in `invoke_handler`
2. Command name matches exactly (case-sensitive)
3. Parameters match expected types
4. Permissions are granted in `capabilities/main.json`

### Notifications Not Showing

**Problem**: Native notifications don't appear

**Solutions**:

**Check permissions**:
```typescript
import { isPermissionGranted, requestPermission } from '@tauri-apps/plugin-notification';

const granted = await isPermissionGranted();
if (!granted) {
  await requestPermission();
}
```

**Platform-specific**:
- **Linux**: Check notification daemon is running
- **macOS**: System Preferences > Notifications > NEXUS
- **Windows**: Settings > System > Notifications > NEXUS

### Auto-Updater Issues

**Problem**: Updates fail to install

**Check**:
1. Update endpoint is accessible
2. Signature verification is correct
3. Sufficient disk space
4. Write permissions

**Debug**:
```typescript
import { check } from '@tauri-apps/plugin-updater';

try {
  const update = await check();
  console.log('Update available:', update?.available);
  console.log('Version:', update?.version);
} catch (error) {
  console.error('Update check failed:', error);
}
```

## Performance Issues

### High CPU Usage

**Possible Causes**:
1. WebSocket reconnection loop
2. Excessive re-renders
3. Memory leaks

**Solutions**:
```bash
# Profile the app
RUST_LOG=debug pnpm dev

# Check for memory leaks in DevTools
# Open DevTools: Cmd+Option+I (macOS) or Ctrl+Shift+I (Windows/Linux)
# Go to Memory tab > Take heap snapshot
```

### High Memory Usage

**Debug**:
1. Open DevTools
2. Go to Memory tab
3. Take heap snapshot
4. Look for detached DOM nodes or large objects

**Fix**:
- Ensure event listeners are cleaned up
- Check for circular references
- Use React.memo for expensive components

### Slow Startup

**Optimize**:
1. Lazy load heavy dependencies
2. Defer non-critical initialization
3. Use code splitting

```typescript
// Lazy load desktop features
const desktop = await import('@nexus/desktop');
```

## Development Issues

### Hot Reload Not Working

**Problem**: Changes don't reflect in running app

**Solutions**:
```bash
# Restart dev server
# Press Ctrl+C, then:
pnpm dev

# Clear cache
rm -rf node_modules/.vite
pnpm dev
```

### TypeScript Errors

**Problem**: Type errors in IDE

**Solutions**:
```bash
# Regenerate types
pnpm type-check

# Restart TypeScript server in VS Code
# Cmd+Shift+P > TypeScript: Restart TS Server
```

### Rust Compilation Errors

**Problem**: Cargo build fails

**Solutions**:
```bash
# Update Rust
rustup update

# Clean build
cd src-tauri
cargo clean
cargo build

# Check for syntax errors
cargo check
```

## Platform-Specific Issues

### Linux: AppImage Won't Run

**Problem**: Permission denied or won't execute

**Solution**:
```bash
chmod +x NEXUS.AppImage
./NEXUS.AppImage
```

### macOS: "App is damaged" Error

**Problem**: macOS Gatekeeper blocks app

**Solution**:
```bash
# Remove quarantine attribute
xattr -cr /Applications/NEXUS.app

# Or allow in System Preferences
# System Preferences > Security & Privacy > Open Anyway
```

### Windows: Antivirus False Positive

**Problem**: Antivirus blocks or deletes app

**Solution**:
1. Add exception in antivirus settings
2. Submit false positive report to antivirus vendor
3. Code sign the application

## Getting Help

If you're still stuck:

1. **Check logs**: Enable debug logging with `RUST_LOG=debug`
2. **Search issues**: Check GitHub issues for similar problems
3. **Ask for help**: Open a new issue with:
   - Operating system and version
   - Node.js and Rust versions
   - Complete error message
   - Steps to reproduce
4. **Join Discord**: Real-time help from the community

## Useful Commands

```bash
# Check versions
node --version
pnpm --version
rustc --version
cargo --version

# Clean everything
rm -rf node_modules
rm -rf src-tauri/target
pnpm install

# Verify setup
./verify.sh

# View logs
RUST_LOG=debug pnpm dev

# Build debug version
pnpm build:debug

# Run tests
pnpm test
cd src-tauri && cargo test
```

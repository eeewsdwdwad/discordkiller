#!/bin/bash

# Quick verification script for desktop package

set -e

echo "🔍 Verifying NEXUS Desktop setup..."
echo ""

# Check Rust
if command -v rustc &> /dev/null; then
    echo "✅ Rust: $(rustc --version)"
else
    echo "❌ Rust not found"
    exit 1
fi

# Check Cargo
if command -v cargo &> /dev/null; then
    echo "✅ Cargo: $(cargo --version)"
else
    echo "❌ Cargo not found"
    exit 1
fi

# Check Node
if command -v node &> /dev/null; then
    echo "✅ Node.js: $(node --version)"
else
    echo "❌ Node.js not found"
    exit 1
fi

# Check pnpm
if command -v pnpm &> /dev/null; then
    echo "✅ pnpm: $(pnpm --version)"
else
    echo "❌ pnpm not found"
    exit 1
fi

# Check Tauri CLI
if cargo install --list | grep -q "tauri-cli"; then
    echo "✅ Tauri CLI installed"
else
    echo "⚠️  Tauri CLI not found (optional, will be installed on first build)"
fi

# Check platform-specific dependencies
echo ""
echo "Platform-specific checks:"

if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    echo "Platform: Linux"

    if pkg-config --exists webkit2gtk-4.1; then
        echo "✅ webkit2gtk-4.1"
    else
        echo "❌ webkit2gtk-4.1 not found"
    fi

    if pkg-config --exists ayatana-appindicator3-0.1; then
        echo "✅ libayatana-appindicator3"
    else
        echo "⚠️  libayatana-appindicator3 not found (system tray may not work)"
    fi

elif [[ "$OSTYPE" == "darwin"* ]]; then
    echo "Platform: macOS"

    if command -v xcode-select &> /dev/null; then
        echo "✅ Xcode Command Line Tools"
    else
        echo "❌ Xcode Command Line Tools not found"
    fi

elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    echo "Platform: Windows"
    echo "✅ WebView2 (assumed installed on Windows 10/11)"
fi

# Check directory structure
echo ""
echo "Directory structure:"

if [ -f "src-tauri/Cargo.toml" ]; then
    echo "✅ src-tauri/Cargo.toml"
else
    echo "❌ src-tauri/Cargo.toml missing"
fi

if [ -f "src-tauri/tauri.conf.json" ]; then
    echo "✅ src-tauri/tauri.conf.json"
else
    echo "❌ src-tauri/tauri.conf.json missing"
fi

if [ -f "src-tauri/src/main.rs" ]; then
    echo "✅ src-tauri/src/main.rs"
else
    echo "❌ src-tauri/src/main.rs missing"
fi

if [ -f "package.json" ]; then
    echo "✅ package.json"
else
    echo "❌ package.json missing"
fi

# Check for icons
echo ""
echo "Icons:"
if [ -d "src-tauri/icons" ]; then
    icon_count=$(find src-tauri/icons -type f | wc -l)
    if [ "$icon_count" -gt 0 ]; then
        echo "✅ Icons directory exists with $icon_count file(s)"
    else
        echo "⚠️  Icons directory is empty (run: pnpm tauri icon <path-to-icon.png>)"
    fi
else
    echo "⚠️  Icons directory not found"
fi

echo ""
echo "📋 Summary:"
echo "  Ready to develop: Run 'pnpm dev'"
echo "  Build for production: Run 'pnpm build'"
echo "  Generate icons: Run 'pnpm tauri icon <path-to-1024x1024.png>'"
echo ""

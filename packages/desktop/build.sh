#!/bin/bash

# Build script for all platforms
# This script helps build the desktop app for distribution

set -e

echo "🏗️  Building NEXUS Desktop for distribution..."
echo ""

# Check if we're in the right directory
if [ ! -f "src-tauri/Cargo.toml" ]; then
    echo "❌ Error: Must be run from packages/desktop directory"
    exit 1
fi

# Parse arguments
BUILD_TYPE="release"
PLATFORM="current"

while [[ $# -gt 0 ]]; do
    case $1 in
        --debug)
            BUILD_TYPE="debug"
            shift
            ;;
        --platform)
            PLATFORM="$2"
            shift 2
            ;;
        *)
            echo "Unknown option: $1"
            echo "Usage: $0 [--debug] [--platform current|linux|macos|windows]"
            exit 1
            ;;
    esac
done

# Build frontend first
echo "📦 Building frontend..."
cd ../frontend
pnpm build
cd ../desktop

# Build Tauri app
echo "🦀 Building Tauri app ($BUILD_TYPE)..."

if [ "$BUILD_TYPE" = "debug" ]; then
    pnpm tauri build --debug
else
    pnpm tauri build
fi

# Show output location
echo ""
echo "✅ Build complete!"
echo ""
echo "📦 Output location:"

if [ "$BUILD_TYPE" = "debug" ]; then
    echo "  src-tauri/target/debug/bundle/"
else
    echo "  src-tauri/target/release/bundle/"
fi

echo ""
echo "Platform-specific bundles:"

if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    echo "  - .deb (Debian/Ubuntu)"
    echo "  - .AppImage (Universal Linux)"
elif [[ "$OSTYPE" == "darwin"* ]]; then
    echo "  - .dmg (macOS installer)"
    echo "  - .app (macOS application)"
elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    echo "  - .msi (Windows installer)"
    echo "  - .exe (Windows executable)"
fi

echo ""
echo "🚀 Ready for distribution!"

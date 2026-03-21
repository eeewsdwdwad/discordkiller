#!/bin/bash

# Icon generation script for NEXUS Desktop
# Generates all required icon formats from a single source image

set -e

if [ $# -eq 0 ]; then
    echo "Usage: $0 <path-to-icon.png>"
    echo ""
    echo "The source icon should be at least 1024x1024 pixels"
    echo "PNG format with transparency recommended"
    exit 1
fi

SOURCE_ICON="$1"

if [ ! -f "$SOURCE_ICON" ]; then
    echo "❌ Error: File not found: $SOURCE_ICON"
    exit 1
fi

echo "🎨 Generating icons from $SOURCE_ICON..."
echo ""

# Check if ImageMagick is installed
if ! command -v convert &> /dev/null; then
    echo "❌ Error: ImageMagick is not installed"
    echo ""
    echo "Install it with:"
    echo "  macOS:   brew install imagemagick"
    echo "  Ubuntu:  sudo apt install imagemagick"
    echo "  Fedora:  sudo dnf install imagemagick"
    exit 1
fi

# Create icons directory if it doesn't exist
mkdir -p icons

# Copy source as base icon
echo "📋 Copying source icon..."
cp "$SOURCE_ICON" icons/icon.png

# Generate PNG sizes
echo "🖼️  Generating PNG icons..."
convert icons/icon.png -resize 32x32 icons/32x32.png
convert icons/icon.png -resize 128x128 icons/128x128.png
convert icons/icon.png -resize 256x256 icons/128x128@2x.png

echo "✅ PNG icons generated"

# Generate Windows ICO
echo "🪟 Generating Windows icon..."
convert icons/icon.png -define icon:auto-resize=256,128,96,64,48,32,16 icons/icon.ico
echo "✅ Windows icon generated"

# Generate macOS ICNS (if on macOS)
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "🍎 Generating macOS icon..."

    # Create iconset directory
    mkdir -p icons/icon.iconset

    # Generate all required sizes
    sips -z 16 16     icons/icon.png --out icons/icon.iconset/icon_16x16.png
    sips -z 32 32     icons/icon.png --out icons/icon.iconset/icon_16x16@2x.png
    sips -z 32 32     icons/icon.png --out icons/icon.iconset/icon_32x32.png
    sips -z 64 64     icons/icon.png --out icons/icon.iconset/icon_32x32@2x.png
    sips -z 128 128   icons/icon.png --out icons/icon.iconset/icon_128x128.png
    sips -z 256 256   icons/icon.png --out icons/icon.iconset/icon_128x128@2x.png
    sips -z 256 256   icons/icon.png --out icons/icon.iconset/icon_256x256.png
    sips -z 512 512   icons/icon.png --out icons/icon.iconset/icon_256x256@2x.png
    sips -z 512 512   icons/icon.png --out icons/icon.iconset/icon_512x512.png
    sips -z 1024 1024 icons/icon.png --out icons/icon.iconset/icon_512x512@2x.png

    # Create ICNS
    iconutil -c icns icons/icon.iconset -o icons/icon.icns

    # Clean up
    rm -rf icons/icon.iconset

    echo "✅ macOS icon generated"
else
    echo "⚠️  Skipping macOS icon (not on macOS)"
    echo "   Generate on macOS or use online converter"
fi

echo ""
echo "✅ Icon generation complete!"
echo ""
echo "Generated files:"
ls -lh icons/
echo ""
echo "Next steps:"
echo "  1. Verify icons look correct"
echo "  2. Build the app: pnpm build"

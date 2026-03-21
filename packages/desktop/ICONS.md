# Icon Requirements

The desktop application requires icons in multiple formats and sizes.

## Required Icons

Place these files in `src-tauri/icons/`:

### PNG Icons (Required)
- `32x32.png` - 32x32 pixels
- `128x128.png` - 128x128 pixels
- `128x128@2x.png` - 256x256 pixels (for Retina displays)
- `icon.png` - 512x512 pixels (base icon)

### Platform-Specific Icons

#### macOS
- `icon.icns` - macOS icon bundle
  - Generate with: `iconutil -c icns icon.iconset`

#### Windows
- `icon.ico` - Windows icon file
  - Should contain multiple sizes: 16x16, 32x32, 48x48, 256x256

#### Linux
- Uses PNG icons (already covered above)

## Generating Icons

### From SVG (Recommended)

If you have an SVG logo:

```bash
# Install ImageMagick
sudo apt install imagemagick  # Linux
brew install imagemagick      # macOS

# Generate PNG icons
convert -background none logo.svg -resize 32x32 32x32.png
convert -background none logo.svg -resize 128x128 128x128.png
convert -background none logo.svg -resize 256x256 128x128@2x.png
convert -background none logo.svg -resize 512x512 icon.png
```

### macOS ICNS

```bash
# Create iconset directory
mkdir icon.iconset

# Generate all required sizes
sips -z 16 16     icon.png --out icon.iconset/icon_16x16.png
sips -z 32 32     icon.png --out icon.iconset/icon_16x16@2x.png
sips -z 32 32     icon.png --out icon.iconset/icon_32x32.png
sips -z 64 64     icon.png --out icon.iconset/icon_32x32@2x.png
sips -z 128 128   icon.png --out icon.iconset/icon_128x128.png
sips -z 256 256   icon.png --out icon.iconset/icon_128x128@2x.png
sips -z 256 256   icon.png --out icon.iconset/icon_256x256.png
sips -z 512 512   icon.png --out icon.iconset/icon_256x256@2x.png
sips -z 512 512   icon.png --out icon.iconset/icon_512x512.png
sips -z 1024 1024 icon.png --out icon.iconset/icon_512x512@2x.png

# Create ICNS
iconutil -c icns icon.iconset
```

### Windows ICO

```bash
# Using ImageMagick
convert icon.png -define icon:auto-resize=256,128,96,64,48,32,16 icon.ico
```

## Using Tauri Icon Plugin

The easiest way is to use Tauri's icon generator:

```bash
# Install
cargo install tauri-cli

# Generate all icons from a single PNG (1024x1024 recommended)
pnpm tauri icon path/to/icon.png
```

This will automatically generate all required icon formats.

## Placeholder Icons

For development, you can use a simple colored square:

```bash
# Create a simple placeholder (requires ImageMagick)
convert -size 512x512 xc:#5865F2 -gravity center \
  -pointsize 200 -fill white -annotate +0+0 "N" \
  icon.png

# Then generate all formats
pnpm tauri icon icon.png
```

## Design Guidelines

- **Minimum size**: 1024x1024 pixels
- **Format**: PNG with transparency
- **Style**: Simple, recognizable at small sizes
- **Colors**: High contrast, avoid fine details
- **Shape**: Works well in both square and rounded corners
- **Background**: Transparent or solid color

## Verification

After adding icons, verify they're correctly referenced in `tauri.conf.json`:

```json
{
  "bundle": {
    "icon": [
      "icons/32x32.png",
      "icons/128x128.png",
      "icons/128x128@2x.png",
      "icons/icon.icns",
      "icons/icon.ico"
    ]
  },
  "app": {
    "trayIcon": {
      "iconPath": "icons/icon.png"
    }
  }
}
```

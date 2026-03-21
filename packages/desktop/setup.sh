#!/bin/bash

# NEXUS Desktop Development Setup Script

set -e

echo "🚀 Setting up NEXUS Desktop development environment..."

# Check for Rust
if ! command -v rustc &> /dev/null; then
    echo "❌ Rust is not installed. Installing via rustup..."
    curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
    source "$HOME/.cargo/env"
else
    echo "✅ Rust is installed: $(rustc --version)"
fi

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 20+ first."
    exit 1
else
    echo "✅ Node.js is installed: $(node --version)"
fi

# Check for pnpm
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm is not installed. Installing..."
    npm install -g pnpm
else
    echo "✅ pnpm is installed: $(pnpm --version)"
fi

# Install platform-specific dependencies
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    echo "📦 Installing Linux dependencies..."
    if command -v apt-get &> /dev/null; then
        sudo apt-get update
        sudo apt-get install -y \
            libwebkit2gtk-4.1-dev \
            build-essential \
            curl \
            wget \
            file \
            libssl-dev \
            libayatana-appindicator3-dev \
            librsvg2-dev
    elif command -v dnf &> /dev/null; then
        sudo dnf install -y \
            webkit2gtk4.1-devel \
            openssl-devel \
            curl \
            wget \
            file \
            libappindicator-gtk3-devel \
            librsvg2-devel
    else
        echo "⚠️  Please install dependencies manually for your Linux distribution"
    fi
elif [[ "$OSTYPE" == "darwin"* ]]; then
    echo "📦 Checking macOS dependencies..."
    if ! command -v xcode-select &> /dev/null; then
        echo "Installing Xcode Command Line Tools..."
        xcode-select --install
    else
        echo "✅ Xcode Command Line Tools installed"
    fi
fi

# Install Tauri CLI
echo "📦 Installing Tauri CLI..."
cargo install tauri-cli --version "^2.0.0" || echo "⚠️  Tauri CLI already installed or failed to install"

# Install Node dependencies
echo "📦 Installing Node dependencies..."
cd "$(dirname "$0")"
pnpm install

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Add icons to src-tauri/icons/ (see ICONS.md)"
echo "  2. Run 'pnpm dev' to start development"
echo "  3. Run 'pnpm build' to create production build"
echo ""
echo "Global shortcuts:"
echo "  - Ctrl+Shift+T: Push-to-Talk"
echo "  - Ctrl+Shift+M: Toggle Mute"
echo "  - Ctrl+Shift+D: Toggle Deafen"

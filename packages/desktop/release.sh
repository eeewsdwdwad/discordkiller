#!/bin/bash

# Release script for NEXUS Desktop
# This script helps prepare and create releases

set -e

echo "🚀 NEXUS Desktop Release Script"
echo ""

# Check if we're in the right directory
if [ ! -f "src-tauri/Cargo.toml" ]; then
    echo "❌ Error: Must be run from packages/desktop directory"
    exit 1
fi

# Check for uncommitted changes
if ! git diff-index --quiet HEAD --; then
    echo "⚠️  Warning: You have uncommitted changes"
    read -p "Continue anyway? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Get current version
CURRENT_VERSION=$(grep '^version = ' src-tauri/Cargo.toml | head -1 | sed 's/version = "\(.*\)"/\1/')
echo "Current version: $CURRENT_VERSION"
echo ""

# Ask for new version
read -p "Enter new version (e.g., 0.2.0): " NEW_VERSION

if [ -z "$NEW_VERSION" ]; then
    echo "❌ Error: Version cannot be empty"
    exit 1
fi

# Validate version format
if ! [[ $NEW_VERSION =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
    echo "❌ Error: Invalid version format. Use semantic versioning (e.g., 0.2.0)"
    exit 1
fi

echo ""
echo "📝 Updating version to $NEW_VERSION..."

# Update Cargo.toml
sed -i.bak "s/^version = \"$CURRENT_VERSION\"/version = \"$NEW_VERSION\"/" src-tauri/Cargo.toml
rm src-tauri/Cargo.toml.bak

# Update package.json
sed -i.bak "s/\"version\": \"$CURRENT_VERSION\"/\"version\": \"$NEW_VERSION\"/" package.json
rm package.json.bak

# Update tauri.conf.json
sed -i.bak "s/\"version\": \"$CURRENT_VERSION\"/\"version\": \"$NEW_VERSION\"/" src-tauri/tauri.conf.json
rm src-tauri/tauri.conf.json.bak

echo "✅ Version updated in all files"
echo ""

# Update CHANGELOG
echo "📝 Update CHANGELOG.md with release notes"
echo "   Opening CHANGELOG.md..."
${EDITOR:-nano} CHANGELOG.md

echo ""
read -p "Have you updated CHANGELOG.md? (y/N) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Please update CHANGELOG.md before continuing"
    exit 1
fi

# Run tests
echo ""
echo "🧪 Running tests..."
pnpm test || {
    echo "❌ Tests failed. Fix them before releasing."
    exit 1
}

echo "✅ Tests passed"
echo ""

# Build
echo "🏗️  Building release..."
pnpm build || {
    echo "❌ Build failed. Fix errors before releasing."
    exit 1
}

echo "✅ Build successful"
echo ""

# Commit changes
echo "📝 Committing changes..."
git add src-tauri/Cargo.toml package.json src-tauri/tauri.conf.json CHANGELOG.md
git commit -m "chore: Release v$NEW_VERSION"

# Create tag
echo "🏷️  Creating git tag..."
git tag -a "v$NEW_VERSION" -m "Release v$NEW_VERSION"

echo ""
echo "✅ Release prepared!"
echo ""
echo "Next steps:"
echo "  1. Review the changes: git show"
echo "  2. Push to remote: git push origin main"
echo "  3. Push tag: git push origin v$NEW_VERSION"
echo "  4. GitHub Actions will build and create the release"
echo ""
echo "To undo this release preparation:"
echo "  git reset --hard HEAD~1"
echo "  git tag -d v$NEW_VERSION"

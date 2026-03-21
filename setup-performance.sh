#!/bin/bash

# Quick setup script for performance monitoring

echo "🚀 Setting up Performance Monitoring..."
echo ""

# Build shared package
echo "Building shared package..."
cd packages/shared && pnpm build
cd ../..

# Install dependencies if needed
echo "Checking dependencies..."
cd packages/frontend
if ! grep -q "web-vitals" package.json; then
    echo "Installing web-vitals..."
    pnpm add web-vitals
fi

if ! grep -q "rollup-plugin-visualizer" package.json; then
    echo "Installing rollup-plugin-visualizer..."
    pnpm add -D rollup-plugin-visualizer
fi

cd ../..

echo ""
echo "✅ Performance monitoring setup complete!"
echo ""
echo "Next steps:"
echo "1. Start backend: cd packages/backend && pnpm dev"
echo "2. Start frontend: cd packages/frontend && pnpm dev"
echo "3. Test monitoring: ./test-performance.sh"
echo ""
echo "Documentation:"
echo "- Full guide: PERFORMANCE_MONITORING.md"
echo "- Quick reference: PERFORMANCE_QUICKREF.md"

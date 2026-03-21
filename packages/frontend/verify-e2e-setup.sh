#!/bin/bash

# E2E Setup Verification Script
# Checks if all required files and dependencies are in place

set -e

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "🔍 Verifying E2E Test Setup..."
echo ""

# Check Node.js version
echo -n "Checking Node.js version... "
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -ge 20 ]; then
    echo -e "${GREEN}✓${NC} Node.js $NODE_VERSION"
else
    echo -e "${RED}✗${NC} Node.js version must be 20 or higher"
    exit 1
fi

# Check pnpm
echo -n "Checking pnpm... "
if command -v pnpm &> /dev/null; then
    PNPM_VERSION=$(pnpm -v)
    echo -e "${GREEN}✓${NC} pnpm $PNPM_VERSION"
else
    echo -e "${RED}✗${NC} pnpm not found"
    exit 1
fi

# Check if Playwright is installed
echo -n "Checking Playwright installation... "
if [ -d "node_modules/@playwright/test" ]; then
    echo -e "${GREEN}✓${NC} Playwright installed"
else
    echo -e "${RED}✗${NC} Playwright not installed. Run: pnpm install"
    exit 1
fi

# Check test files
echo ""
echo "Checking test files..."
TEST_FILES=(
    "e2e/smoke.spec.ts"
    "e2e/auth.spec.ts"
    "e2e/servers.spec.ts"
    "e2e/channels.spec.ts"
    "e2e/messaging.spec.ts"
    "e2e/voice.spec.ts"
    "e2e/settings.spec.ts"
    "e2e/integration.spec.ts"
    "e2e/visual.spec.ts"
    "e2e/performance.spec.ts"
    "e2e/accessibility.spec.ts"
    "e2e/error-handling.spec.ts"
)

for file in "${TEST_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo -e "  ${GREEN}✓${NC} $file"
    else
        echo -e "  ${RED}✗${NC} $file missing"
    fi
done

# Check helper files
echo ""
echo "Checking helper files..."
HELPER_FILES=(
    "e2e/helpers/auth.helpers.ts"
    "e2e/helpers/server.helpers.ts"
    "e2e/helpers/channel.helpers.ts"
    "e2e/helpers/message.helpers.ts"
    "e2e/helpers/index.ts"
)

for file in "${HELPER_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo -e "  ${GREEN}✓${NC} $file"
    else
        echo -e "  ${RED}✗${NC} $file missing"
    fi
done

# Check configuration files
echo ""
echo "Checking configuration files..."
CONFIG_FILES=(
    "playwright.config.ts"
    "e2e/tsconfig.json"
    "e2e/fixtures.ts"
    "e2e/test-data-factory.ts"
    "e2e/page-objects.ts"
    "e2e/global-setup.ts"
    "e2e/global-teardown.ts"
)

for file in "${CONFIG_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo -e "  ${GREEN}✓${NC} $file"
    else
        echo -e "  ${RED}✗${NC} $file missing"
    fi
done

# Check documentation
echo ""
echo "Checking documentation..."
DOC_FILES=(
    "e2e/README.md"
    "E2E-QUICKSTART.md"
    "TEST-COVERAGE.md"
    "E2E-CHECKLIST.md"
    "e2e/EXAMPLES.md"
)

for file in "${DOC_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo -e "  ${GREEN}✓${NC} $file"
    else
        echo -e "  ${RED}✗${NC} $file missing"
    fi
done

# Check package.json scripts
echo ""
echo "Checking package.json scripts..."
if grep -q "test:e2e" package.json; then
    echo -e "  ${GREEN}✓${NC} test:e2e script found"
else
    echo -e "  ${RED}✗${NC} test:e2e script missing"
fi

# Check services
echo ""
echo "Checking services..."
echo -n "  Backend (port 3000)... "
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} Running"
else
    echo -e "${YELLOW}⚠${NC} Not running (will be needed for tests)"
fi

echo -n "  Frontend (port 5173)... "
if curl -s http://localhost:5173 > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} Running"
else
    echo -e "${YELLOW}⚠${NC} Not running (Playwright will start it)"
fi

# Summary
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${GREEN}✓ E2E Test Setup Verification Complete!${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Next steps:"
echo "  1. Install Playwright browsers: npx playwright install"
echo "  2. Start backend server: cd ../backend && pnpm dev"
echo "  3. Run smoke tests: pnpm test:e2e smoke.spec.ts"
echo "  4. Run all tests: pnpm test:e2e"
echo ""

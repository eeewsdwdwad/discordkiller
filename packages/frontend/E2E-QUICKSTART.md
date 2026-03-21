# Quick Start Guide

## Prerequisites

1. **Backend server must be running** on `http://localhost:3000`
2. **Database must be set up** and migrations applied
3. **Node.js 18+** and **pnpm 8+** installed

## Installation

```bash
# Install dependencies
pnpm install

# Install Playwright browsers
cd packages/frontend
npx playwright install
```

## Running Tests

### Quick Smoke Test (Fastest)
Run critical tests only to verify basic functionality:

```bash
pnpm test:e2e smoke.spec.ts
```

### Run All Tests
```bash
pnpm test:e2e
```

### Run Specific Test Suite
```bash
pnpm test:e2e auth.spec.ts
pnpm test:e2e messaging.spec.ts
pnpm test:e2e servers.spec.ts
```

### Interactive Mode (Recommended for Development)
```bash
pnpm test:e2e:ui
```

### Debug Mode
```bash
pnpm test:e2e:debug
```

### Run in Specific Browser
```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

## Test Execution Order

For best results, run tests in this order:

1. **Smoke tests** - Quick validation (30 seconds)
   ```bash
   pnpm test:e2e smoke.spec.ts
   ```

2. **Authentication tests** - Core functionality (2 minutes)
   ```bash
   pnpm test:e2e auth.spec.ts
   ```

3. **Feature tests** - Specific features (5 minutes)
   ```bash
   pnpm test:e2e servers.spec.ts channels.spec.ts messaging.spec.ts
   ```

4. **Integration tests** - End-to-end flows (3 minutes)
   ```bash
   pnpm test:e2e integration.spec.ts
   ```

5. **Visual regression** - UI consistency (2 minutes)
   ```bash
   pnpm test:e2e visual.spec.ts
   ```

## Common Issues

### Tests fail with "Target closed"
**Solution**: Ensure backend server is running
```bash
cd packages/backend
pnpm dev
```

### Tests timeout
**Solution**: Increase timeout in `playwright.config.ts` or check if services are slow

### "Cannot find module" errors
**Solution**: Rebuild and reinstall
```bash
pnpm install
cd packages/frontend
npx playwright install
```

### Database connection errors
**Solution**: Ensure PostgreSQL is running and migrations are applied
```bash
cd packages/backend
pnpm prisma migrate deploy
```

## Viewing Results

### HTML Report
```bash
pnpm test:e2e:report
```

### Screenshots and Videos
Failed tests automatically capture:
- Screenshots: `test-results/**/*.png`
- Videos: `test-results/**/*.webm`
- Traces: `test-results/**/*.zip`

## CI/CD

Tests run automatically on:
- Push to `main` or `develop`
- Pull requests

View results in GitHub Actions artifacts.

## Tips

1. **Run smoke tests first** to catch critical issues quickly
2. **Use UI mode** for debugging and test development
3. **Run specific tests** during development to save time
4. **Check HTML report** for detailed failure analysis
5. **Update snapshots** when UI changes are intentional

## Next Steps

- Read the full [E2E Testing Documentation](./e2e/README.md)
- Explore test helpers in `e2e/helpers/`
- Add new test cases as features are developed
- Configure CI/CD for your environment

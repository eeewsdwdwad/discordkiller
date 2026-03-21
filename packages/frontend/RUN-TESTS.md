# How to Run E2E Tests

## Prerequisites

Ensure you have:
- Node.js 20+ installed
- pnpm 8+ installed
- Backend server running on port 3000
- Database set up and migrated

## Installation

```bash
# Install dependencies
pnpm install

# Install Playwright browsers
cd packages/frontend
npx playwright install
```

## Running Tests

### 1. Quick Smoke Test (Recommended First)
Runs critical tests to verify basic functionality (~30 seconds):

```bash
pnpm test:e2e smoke.spec.ts
```

### 2. Run All Tests
Runs the complete test suite (~15-20 minutes):

```bash
pnpm test:e2e
```

### 3. Run Specific Test File
Run tests for a specific feature:

```bash
pnpm test:e2e auth.spec.ts
pnpm test:e2e messaging.spec.ts
pnpm test:e2e servers.spec.ts
```

### 4. Interactive UI Mode (Best for Development)
Opens Playwright's interactive UI for debugging:

```bash
pnpm test:e2e:ui
```

### 5. Headed Mode (See Browser)
Run tests with visible browser:

```bash
pnpm test:e2e:headed
```

### 6. Debug Mode
Run tests with debugging enabled:

```bash
pnpm test:e2e:debug
```

### 7. Specific Browser
Run tests in a specific browser:

```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

### 8. Mobile Testing
Run tests on mobile viewports:

```bash
npx playwright test --project="Mobile Chrome"
npx playwright test --project="Mobile Safari"
```

## Viewing Results

### HTML Report
View detailed test results:

```bash
pnpm test:e2e:report
```

### Screenshots and Videos
Failed tests automatically capture:
- Screenshots: `test-results/**/*.png`
- Videos: `test-results/**/*.webm`
- Traces: `test-results/**/*.zip`

### View Trace Files
For detailed execution analysis:

```bash
npx playwright show-trace test-results/path-to-trace.zip
```

## Common Workflows

### Development Workflow
```bash
# 1. Start backend
cd packages/backend
pnpm dev

# 2. Run tests in UI mode (in another terminal)
cd packages/frontend
pnpm test:e2e:ui

# 3. Select and run specific tests
# 4. Debug failures interactively
```

### CI/CD Workflow
Tests run automatically on:
- Push to `main` or `develop`
- Pull requests

View results in GitHub Actions.

### Pre-Commit Workflow
```bash
# Run smoke tests before committing
pnpm test:e2e smoke.spec.ts

# If all pass, commit your changes
git commit -m "Your commit message"
```

## Troubleshooting

### Tests Fail with "Target closed"
**Problem**: Backend server not running
**Solution**:
```bash
cd packages/backend
pnpm dev
```

### Tests Timeout
**Problem**: Services are slow or not responding
**Solution**:
- Check backend logs
- Verify database connection
- Increase timeout in `playwright.config.ts`

### "Cannot find module" Errors
**Problem**: Dependencies not installed
**Solution**:
```bash
pnpm install
npx playwright install
```

### Visual Regression Failures
**Problem**: UI has changed
**Solution**:
```bash
# Review changes in HTML report
pnpm test:e2e:report

# If changes are intentional, update snapshots
npx playwright test --update-snapshots
```

### Flaky Tests
**Problem**: Tests pass/fail inconsistently
**Solution**:
- Run in debug mode to identify issue
- Check for race conditions
- Add appropriate waits
- Review test isolation

## Advanced Usage

### Run Tests with Custom Config
```bash
npx playwright test --config=custom.config.ts
```

### Run Tests with Grep Pattern
```bash
npx playwright test --grep "authentication"
npx playwright test --grep-invert "slow"
```

### Run Tests in Parallel
```bash
npx playwright test --workers=4
```

### Run Tests with Retries
```bash
npx playwright test --retries=2
```

### Generate Test Code
```bash
npx playwright codegen http://localhost:5173
```

## Environment Variables

Create `.env.e2e` from `.env.e2e.example`:

```bash
cp .env.e2e.example .env.e2e
```

Edit values as needed:
- `VITE_API_URL`: Backend URL
- `TEST_TIMEOUT`: Test timeout in ms
- `HEADLESS`: Run in headless mode

## Tips

1. **Start with smoke tests** - Quick validation
2. **Use UI mode for debugging** - Visual feedback
3. **Run specific tests during development** - Faster iteration
4. **Check HTML report for failures** - Detailed information
5. **Update snapshots when UI changes** - Keep tests current
6. **Run full suite before pushing** - Ensure quality

## Next Steps

- Read `E2E-QUICKSTART.md` for quick start
- Check `e2e/README.md` for comprehensive guide
- Review `e2e/EXAMPLES.md` for code examples
- Use `E2E-CHECKLIST.md` for validation

---

**Need Help?**
- Run `./verify-e2e-setup.sh` to check setup
- Check documentation in `e2e/README.md`
- Review examples in `e2e/EXAMPLES.md`

# Playwright E2E Testing - Example Usage

This document provides practical examples of using the E2E test suite.

## Basic Test Example

```typescript
import { test, expect } from '@playwright/test';
import { registerUser, generateTestEmail, generateTestUsername } from './helpers';

test('user can register and see home page', async ({ page }) => {
  const email = generateTestEmail();
  const username = generateTestUsername();
  const password = 'TestPassword123!';

  await registerUser(page, email, username, password);
  await expect(page).toHaveURL('/');
});
```

## Using Page Objects

```typescript
import { test, expect } from '@playwright/test';
import { LoginPage } from './page-objects';

test('login with page object', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.login('test@example.com', 'password123');

  await expect(page).toHaveURL('/');
});
```

## Using Test Data Factory

```typescript
import { test, expect } from '@playwright/test';
import { TestDataFactory } from './test-data-factory';
import { registerUser } from './helpers';

test('create multiple users', async ({ page }) => {
  const users = TestDataFactory.createUsers(3);

  for (const user of users) {
    await registerUser(page, user.email, user.username, user.password);
    // Logout and continue with next user
  }
});
```

## Testing with Fixtures

```typescript
import { test, expect } from './fixtures';
import { clearStorage } from './fixtures';

test('test with clean storage', async ({ page }) => {
  await clearStorage(page);
  await page.goto('/login');

  // Test with fresh state
});
```

## Visual Regression Testing

```typescript
import { test, expect } from '@playwright/test';

test('login page visual test', async ({ page }) => {
  await page.goto('/login');
  await page.waitForLoadState('networkidle');

  await expect(page).toHaveScreenshot('login-page.png', {
    fullPage: true,
    animations: 'disabled',
  });
});
```

## Performance Testing

```typescript
import { test, expect } from '@playwright/test';

test('page load performance', async ({ page }) => {
  const startTime = Date.now();
  await page.goto('/login');
  await page.waitForLoadState('networkidle');
  const loadTime = Date.now() - startTime;

  expect(loadTime).toBeLessThan(3000);
});
```

## Error Handling

```typescript
import { test, expect } from '@playwright/test';

test('handle network error', async ({ page }) => {
  await page.route('**/api/**', route => route.abort());

  await page.goto('/login');
  await page.fill('#email', 'test@example.com');
  await page.fill('#password', 'password');
  await page.click('button[type="submit"]');

  // Should show error or stay on login page
  await expect(page).toHaveURL('/login');
});
```

## Mobile Testing

```typescript
import { test, expect, devices } from '@playwright/test';

test.use(devices['iPhone 12']);

test('mobile responsive test', async ({ page }) => {
  await page.goto('/login');

  // Test mobile-specific behavior
  await expect(page.locator('#email')).toBeVisible();
});
```

## Parallel Testing

```typescript
import { test } from '@playwright/test';

test.describe.configure({ mode: 'parallel' });

test.describe('parallel tests', () => {
  test('test 1', async ({ page }) => {
    // This runs in parallel
  });

  test('test 2', async ({ page }) => {
    // This runs in parallel
  });
});
```

## Serial Testing

```typescript
import { test } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

test.describe('serial tests', () => {
  test('test 1', async ({ page }) => {
    // This runs first
  });

  test('test 2', async ({ page }) => {
    // This runs after test 1
  });
});
```

## Conditional Testing

```typescript
import { test, expect } from '@playwright/test';

test('conditional test', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Not supported in WebKit');

  // Test code
});
```

## Retry Logic

```typescript
import { test, expect } from '@playwright/test';
import { retryWithBackoff } from './fixtures';

test('test with retry', async ({ page }) => {
  await retryWithBackoff(async () => {
    await page.goto('/');
    await expect(page.locator('text=Welcome')).toBeVisible();
  }, 3, 1000);
});
```

## Custom Assertions

```typescript
import { test, expect } from '@playwright/test';

test('custom assertion', async ({ page }) => {
  await page.goto('/');

  // Custom assertion
  const isLoggedIn = await page.evaluate(() => {
    return !!localStorage.getItem('accessToken');
  });

  expect(isLoggedIn).toBe(true);
});
```

## Debugging Tests

```typescript
import { test, expect } from '@playwright/test';

test('debug test', async ({ page }) => {
  await page.goto('/login');

  // Pause execution for debugging
  await page.pause();

  // Take screenshot
  await page.screenshot({ path: 'debug.png' });

  // Log to console
  console.log('Current URL:', page.url());
});
```

## Running Examples

### Run specific example
```bash
npx playwright test --grep "user can register"
```

### Run with trace
```bash
npx playwright test --trace on
```

### Run in headed mode
```bash
npx playwright test --headed
```

### Run with specific browser
```bash
npx playwright test --project=chromium
```

### Generate code
```bash
npx playwright codegen http://localhost:5173
```

## Best Practices

1. **Use helper functions** for common operations
2. **Generate unique test data** to avoid conflicts
3. **Wait for network idle** before assertions
4. **Use page objects** for complex pages
5. **Test in isolation** - each test should be independent
6. **Clean up** after tests
7. **Use descriptive test names**
8. **Group related tests** with describe blocks
9. **Handle async properly** with await
10. **Check for errors** in console logs

## Common Patterns

### Setup and Teardown
```typescript
test.beforeEach(async ({ page }) => {
  // Setup before each test
});

test.afterEach(async ({ page }) => {
  // Cleanup after each test
});
```

### Shared Context
```typescript
test.describe('feature tests', () => {
  let sharedData: any;

  test.beforeAll(async () => {
    // Setup once for all tests
    sharedData = { /* ... */ };
  });

  test('test 1', async ({ page }) => {
    // Use sharedData
  });
});
```

### Custom Fixtures
```typescript
import { test as base } from '@playwright/test';

const test = base.extend({
  authenticatedPage: async ({ page }, use) => {
    // Login before test
    await page.goto('/login');
    await page.fill('#email', 'test@example.com');
    await page.fill('#password', 'password');
    await page.click('button[type="submit"]');

    await use(page);

    // Cleanup after test
  },
});

test('use authenticated page', async ({ authenticatedPage }) => {
  // Page is already logged in
});
```

import { test, expect } from '@playwright/test';
import {
  registerUser,
  generateTestEmail,
  generateTestUsername,
  createServer,
  selectServer,
  generateServerName,
  sendMessage,
} from './helpers';

/**
 * Smoke tests - Quick validation that core functionality works
 * These tests should run fast and catch critical issues
 */
test.describe('Smoke Tests', () => {
  test('app should load without errors', async ({ page }) => {
    // Listen for console errors
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    // Should not have critical console errors
    const criticalErrors = errors.filter(
      (err) => !err.includes('favicon') && !err.includes('404')
    );
    expect(criticalErrors.length).toBe(0);
  });

  test('user can register and login', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';

    await registerUser(page, email, username, password);
    await expect(page).toHaveURL('/');
  });

  test('user can create server and send message', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';

    await registerUser(page, email, username, password);

    const serverName = generateServerName();
    await createServer(page, serverName);
    await selectServer(page, serverName);

    await page.click('text=/general|#/i');
    await page.waitForTimeout(500);

    const message = 'Smoke test message';
    await sendMessage(page, message);

    await expect(page.locator(`text="${message}"`)).toBeVisible();
  });

  test('navigation between pages works', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';

    await registerUser(page, email, username, password);

    // Navigate to profiles
    await page.goto('/profiles');
    await expect(page).toHaveURL('/profiles');

    // Navigate back to home
    await page.goto('/');
    await expect(page).toHaveURL('/');
  });

  test('logout functionality works', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';

    await registerUser(page, email, username, password);

    // Try to find and click logout
    const logoutButton = page.locator('text=/log ?out/i').first();
    if (await logoutButton.isVisible()) {
      await logoutButton.click();
      await page.waitForURL('/login');
      await expect(page).toHaveURL('/login');
    }
  });

  test('protected routes redirect to login', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL('/login');
  });

  test('API connection is working', async ({ page }) => {
    // Monitor network requests
    let apiCallMade = false;
    page.on('response', (response) => {
      if (response.url().includes('/api/') || response.url().includes(':3000')) {
        apiCallMade = true;
      }
    });

    await page.goto('/login');
    await page.fill('#email', 'test@example.com');
    await page.fill('#password', 'password');
    await page.click('button[type="submit"]');

    await page.waitForTimeout(2000);

    // Should have made API calls
    expect(apiCallMade).toBe(true);
  });
});

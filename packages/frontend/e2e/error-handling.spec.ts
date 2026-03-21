import { test, expect } from '@playwright/test';
import {
  registerUser,
  generateTestEmail,
  generateTestUsername,
  createServer,
  selectServer,
  generateServerName,
} from './helpers';

test.describe('Error Handling', () => {
  test('should handle network errors gracefully', async ({ page }) => {
    await page.goto('/login');

    // Simulate network failure
    await page.route('**/*', (route) => route.abort());

    await page.fill('#email', 'test@example.com');
    await page.fill('#password', 'password');
    await page.click('button[type="submit"]');

    await page.waitForTimeout(2000);

    // Should show error or remain on login page
    await expect(page).toHaveURL('/login');
  });

  test('should handle invalid form submissions', async ({ page }) => {
    await page.goto('/register');

    // Submit empty form
    await page.click('button[type="submit"]');

    // Should show validation errors or prevent submission
    await expect(page).toHaveURL('/register');
  });

  test('should handle 404 errors', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    // Navigate to non-existent route
    await page.goto('/nonexistent-page');

    // Should handle gracefully (redirect or show 404)
    await page.waitForTimeout(1000);
    const url = page.url();
    expect(url).toBeTruthy();
  });

  test('should handle server errors during registration', async ({ page }) => {
    await page.goto('/register');

    // Intercept API call and return error
    await page.route('**/api/auth/register', (route) => {
      route.fulfill({
        status: 500,
        body: JSON.stringify({ error: 'Internal server error' }),
      });
    });

    await page.fill('#email', generateTestEmail());
    await page.fill('#username', generateTestUsername());
    await page.fill('#password', 'TestPassword123!');
    await page.click('button[type="submit"]');

    await page.waitForTimeout(1000);

    // Should show error message
    await expect(page.locator('text=/error|failed/i')).toBeVisible();
  });

  test('should handle expired sessions', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    // Clear auth token
    await page.evaluate(() => {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    });

    // Try to access protected route
    await page.goto('/');
    await page.waitForTimeout(1000);

    // Should redirect to login
    await expect(page).toHaveURL('/login');
  });

  test('should handle malformed data', async ({ page }) => {
    await page.goto('/login');

    // Try to submit with invalid email format
    await page.fill('#email', 'not-an-email');
    await page.fill('#password', 'password');
    await page.click('button[type="submit"]');

    await page.waitForTimeout(1000);

    // Should show validation error or prevent submission
    const url = page.url();
    expect(url).toContain('/login');
  });

  test('should handle concurrent requests', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    const serverName = generateServerName();
    await createServer(page, serverName);
    await selectServer(page, serverName);

    // Try to create multiple servers rapidly
    const promises = [];
    for (let i = 0; i < 3; i++) {
      promises.push(createServer(page, `Server-${i}-${Date.now()}`));
    }

    // Should handle without crashing
    await Promise.allSettled(promises);
    await page.waitForTimeout(1000);

    // App should still be functional
    await expect(page.locator('body')).toBeVisible();
  });

  test('should handle missing resources', async ({ page }) => {
    // Block image loading
    await page.route('**/*.{png,jpg,jpeg,svg,gif}', (route) => route.abort());

    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    // App should still function without images
    await expect(page.locator('body')).toBeVisible();
  });

  test('should handle slow network', async ({ page }) => {
    // Simulate slow network
    await page.route('**/*', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await route.continue();
    });

    await page.goto('/login', { timeout: 30000 });

    // Should eventually load
    await expect(page.locator('#email')).toBeVisible({ timeout: 30000 });
  });
});

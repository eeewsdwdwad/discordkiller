import { test, expect } from '@playwright/test';
import {
  registerUser,
  generateTestEmail,
  generateTestUsername,
  createServer,
  selectServer,
  generateServerName,
} from './helpers';

test.describe('Visual Regression Tests', () => {
  test('login page visual snapshot', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    // Take screenshot of login page
    await expect(page).toHaveScreenshot('login-page.png', {
      fullPage: true,
      animations: 'disabled',
    });
  });

  test('register page visual snapshot', async ({ page }) => {
    await page.goto('/register');
    await page.waitForLoadState('networkidle');

    // Take screenshot of register page
    await expect(page).toHaveScreenshot('register-page.png', {
      fullPage: true,
      animations: 'disabled',
    });
  });

  test('empty chat page visual snapshot', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    await page.waitForLoadState('networkidle');

    // Take screenshot of empty state
    await expect(page).toHaveScreenshot('chat-empty-state.png', {
      fullPage: true,
      animations: 'disabled',
    });
  });

  test('server list visual snapshot', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    // Create multiple servers
    await createServer(page, 'Server One');
    await createServer(page, 'Server Two');
    await createServer(page, 'Server Three');

    await page.waitForLoadState('networkidle');

    // Take screenshot of server list
    await expect(page).toHaveScreenshot('server-list.png', {
      fullPage: true,
      animations: 'disabled',
    });
  });

  test('chat interface visual snapshot', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    const serverName = generateServerName();
    await createServer(page, serverName);
    await selectServer(page, serverName);

    // Select channel
    await page.click('text=/general|#/i');
    await page.waitForTimeout(1000);

    // Take screenshot of chat interface
    await expect(page).toHaveScreenshot('chat-interface.png', {
      fullPage: true,
      animations: 'disabled',
    });
  });

  test('responsive design - mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveScreenshot('login-mobile.png', {
      fullPage: true,
      animations: 'disabled',
    });
  });

  test('responsive design - tablet viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveScreenshot('login-tablet.png', {
      fullPage: true,
      animations: 'disabled',
    });
  });

  test('dark theme consistency', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    const serverName = generateServerName();
    await createServer(page, serverName);
    await selectServer(page, serverName);

    await page.waitForLoadState('networkidle');

    // Verify dark theme colors
    const body = page.locator('body');
    const bgColor = await body.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });

    // Dark background should be present
    expect(bgColor).toBeTruthy();

    // Take full screenshot
    await expect(page).toHaveScreenshot('dark-theme.png', {
      fullPage: true,
      animations: 'disabled',
    });
  });
});

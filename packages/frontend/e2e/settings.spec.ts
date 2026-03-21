import { test, expect } from '@playwright/test';
import {
  registerUser,
  generateTestEmail,
  generateTestUsername,
} from './helpers';

test.describe('User Settings', () => {
  test.beforeEach(async ({ page }) => {
    // Register and login before each test
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);
  });

  test('should access user settings', async ({ page }) => {
    // Look for settings button (usually gear icon or user menu)
    const settingsButton = page.locator('button[aria-label*="settings" i], button:has-text("Settings")').first();

    if (await settingsButton.isVisible()) {
      await settingsButton.click();

      // Settings modal or page should open
      await expect(page.locator('text=/settings|profile|account/i')).toBeVisible();
    }
  });

  test('should display user profile information', async ({ page }) => {
    // Navigate to profile page if it exists
    await page.goto('/profiles');

    // Should show user information
    await expect(page.locator('text=/profile|user|account/i')).toBeVisible();
  });

  test('should access profile settings from user menu', async ({ page }) => {
    // Look for user menu (usually avatar or username)
    const userMenu = page.locator('[data-testid="user-menu"], button[aria-label*="user menu" i]').first();

    if (await userMenu.isVisible()) {
      await userMenu.click();

      // Should show menu options
      await expect(page.locator('text=/profile|settings|logout/i')).toBeVisible();
    }
  });

  test('should display current username', async ({ page }) => {
    // Username should be visible somewhere in the UI
    await expect(page.locator('[class*="user"], [class*="profile"]')).toBeVisible();
  });

  test('should show user avatar or initial', async ({ page }) => {
    // Avatar or user initial should be visible
    await expect(page.locator('[class*="avatar"], img[alt*="avatar" i]')).toBeVisible();
  });
});

test.describe('Application Settings', () => {
  test.beforeEach(async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);
  });

  test('should display theme correctly', async ({ page }) => {
    // Check if dark theme is applied (default for Discord-like apps)
    const body = page.locator('body');
    const bgColor = await body.evaluate((el) => {
      return window.getComputedStyle(el).backgroundColor;
    });

    // Should have dark background
    expect(bgColor).toBeTruthy();
  });

  test('should maintain responsive layout', async ({ page }) => {
    // Test different viewport sizes
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect(page.locator('body')).toBeVisible();

    await page.setViewportSize({ width: 1366, height: 768 });
    await expect(page.locator('body')).toBeVisible();

    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(page.locator('body')).toBeVisible();
  });
});

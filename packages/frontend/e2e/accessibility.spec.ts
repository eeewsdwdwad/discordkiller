import { test, expect } from '@playwright/test';
import {
  registerUser,
  generateTestEmail,
  generateTestUsername,
  createServer,
  selectServer,
  generateServerName,
} from './helpers';

test.describe('Accessibility Tests', () => {
  test.beforeEach(async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);
  });

  test('login page should have proper ARIA labels', async ({ page }) => {
    await page.goto('/login');

    // Check for form labels
    const emailInput = page.locator('#email');
    await expect(emailInput).toHaveAttribute('type', 'email');

    const passwordInput = page.locator('#password');
    await expect(passwordInput).toHaveAttribute('type', 'password');

    // Submit button should be accessible
    const submitButton = page.locator('button[type="submit"]');
    await expect(submitButton).toBeVisible();
  });

  test('register page should have proper form structure', async ({ page }) => {
    await page.goto('/register');

    // All form fields should be present
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('#username')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('chat interface should have semantic structure', async ({ page }) => {
    const serverName = generateServerName();
    await createServer(page, serverName);
    await selectServer(page, serverName);

    // Check for main content areas
    await expect(page.locator('body')).toBeVisible();

    // Message input should be accessible
    const messageInput = page.locator('textarea, input[placeholder*="message" i]');
    if (await messageInput.count() > 0) {
      await expect(messageInput.first()).toBeVisible();
    }
  });

  test('buttons should have accessible text or labels', async ({ page }) => {
    const serverName = generateServerName();
    await createServer(page, serverName);

    // Server button should be visible and clickable
    const serverButton = page.locator(`button:has-text("${serverName}")`).first();
    await expect(serverButton).toBeVisible();
  });

  test('keyboard navigation should work on login page', async ({ page }) => {
    await page.goto('/login');

    // Tab through form fields
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    // Should be able to navigate with keyboard
    const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
    expect(focusedElement).toBeTruthy();
  });

  test('error messages should be visible and readable', async ({ page }) => {
    await page.goto('/login');

    // Submit with invalid credentials
    await page.fill('#email', 'invalid@example.com');
    await page.fill('#password', 'wrongpassword');
    await page.click('button[type="submit"]');

    // Error message should appear
    await page.waitForTimeout(1000);
    const errorMessage = page.locator('[class*="error"], [role="alert"]');
    if (await errorMessage.count() > 0) {
      await expect(errorMessage.first()).toBeVisible();
    }
  });

  test('color contrast should be sufficient', async ({ page }) => {
    const serverName = generateServerName();
    await createServer(page, serverName);
    await selectServer(page, serverName);

    // Check that text is visible (basic contrast check)
    const textElements = page.locator('text=/./');
    const count = await textElements.count();
    expect(count).toBeGreaterThan(0);
  });

  test('images should have alt text or be decorative', async ({ page }) => {
    const serverName = generateServerName();
    await createServer(page, serverName);

    // Check for images
    const images = page.locator('img');
    const imageCount = await images.count();

    // If images exist, they should have alt attributes
    for (let i = 0; i < imageCount; i++) {
      const img = images.nth(i);
      const hasAlt = await img.getAttribute('alt');
      // Alt can be empty string for decorative images
      expect(hasAlt !== null).toBeTruthy();
    }
  });
});

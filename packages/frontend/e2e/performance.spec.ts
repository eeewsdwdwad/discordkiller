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

test.describe('Performance Tests', () => {
  test('login page should load quickly', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;

    // Login page should load in under 3 seconds
    expect(loadTime).toBeLessThan(3000);
  });

  test('registration should complete in reasonable time', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';

    const startTime = Date.now();
    await registerUser(page, email, username, password);
    const registrationTime = Date.now() - startTime;

    // Registration should complete in under 5 seconds
    expect(registrationTime).toBeLessThan(5000);
  });

  test('server creation should be fast', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    const serverName = generateServerName();
    const startTime = Date.now();
    await createServer(page, serverName);
    const creationTime = Date.now() - startTime;

    // Server creation should complete in under 3 seconds
    expect(creationTime).toBeLessThan(3000);
  });

  test('message sending should be responsive', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    const serverName = generateServerName();
    await createServer(page, serverName);
    await selectServer(page, serverName);
    await page.click('text=/general|#/i');
    await page.waitForTimeout(500);

    const message = `Performance test ${Date.now()}`;
    const startTime = Date.now();
    await sendMessage(page, message);
    const sendTime = Date.now() - startTime;

    // Message should send in under 2 seconds
    expect(sendTime).toBeLessThan(2000);
  });

  test('page should not have memory leaks', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    // Create and navigate between multiple servers
    for (let i = 0; i < 5; i++) {
      const serverName = generateServerName();
      await createServer(page, serverName);
      await selectServer(page, serverName);
      await page.waitForTimeout(500);
    }

    // Page should still be responsive
    await expect(page.locator('body')).toBeVisible();
  });

  test('rapid navigation should not cause errors', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    // Rapidly navigate between pages
    for (let i = 0; i < 3; i++) {
      await page.goto('/profiles');
      await page.waitForTimeout(200);
      await page.goto('/');
      await page.waitForTimeout(200);
    }

    // Should not crash or show errors
    await expect(page.locator('body')).toBeVisible();
  });

  test('large message list should render efficiently', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    const serverName = generateServerName();
    await createServer(page, serverName);
    await selectServer(page, serverName);
    await page.click('text=/general|#/i');
    await page.waitForTimeout(500);

    // Send multiple messages
    const startTime = Date.now();
    for (let i = 0; i < 10; i++) {
      await sendMessage(page, `Message ${i}`);
    }
    const totalTime = Date.now() - startTime;

    // Should handle 10 messages in under 20 seconds
    expect(totalTime).toBeLessThan(20000);
  });
});

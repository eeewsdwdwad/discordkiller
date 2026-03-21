import { test, expect } from '@playwright/test';
import {
  registerUser,
  generateTestEmail,
  generateTestUsername,
  createServer,
  selectServer,
  generateServerName,
} from './helpers';

test.describe('Server Management', () => {
  test.beforeEach(async ({ page }) => {
    // Register and login before each test
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);
  });

  test('should display empty server list for new user', async ({ page }) => {
    // New user should see empty state or create server prompt
    await expect(page.locator('text=/create.*server|no servers/i')).toBeVisible();
  });

  test('should create a new server', async ({ page }) => {
    const serverName = generateServerName();

    await createServer(page, serverName);

    // Server should appear in server list
    await expect(page.locator(`text="${serverName}"`)).toBeVisible();
  });

  test('should select and display server', async ({ page }) => {
    const serverName = generateServerName();

    await createServer(page, serverName);
    await selectServer(page, serverName);

    // Should show server name and channels
    await expect(page.locator(`text="${serverName}"`)).toBeVisible();
    await expect(page.locator('text=/general|channel/i')).toBeVisible();
  });

  test('should create multiple servers', async ({ page }) => {
    const server1 = generateServerName();
    const server2 = generateServerName();
    const server3 = generateServerName();

    await createServer(page, server1);
    await createServer(page, server2);
    await createServer(page, server3);

    // All servers should be visible
    await expect(page.locator(`text="${server1}"`)).toBeVisible();
    await expect(page.locator(`text="${server2}"`)).toBeVisible();
    await expect(page.locator(`text="${server3}"`)).toBeVisible();
  });

  test('should switch between servers', async ({ page }) => {
    const server1 = generateServerName();
    const server2 = generateServerName();

    await createServer(page, server1);
    await createServer(page, server2);

    // Select first server
    await selectServer(page, server1);
    await expect(page.locator(`text="${server1}"`)).toBeVisible();

    // Switch to second server
    await selectServer(page, server2);
    await expect(page.locator(`text="${server2}"`)).toBeVisible();
  });

  test('should show server settings', async ({ page }) => {
    const serverName = generateServerName();

    await createServer(page, serverName);
    await selectServer(page, serverName);

    // Right-click or click settings button
    const serverButton = page.locator(`button:has-text("${serverName}")`).first();
    await serverButton.click({ button: 'right' });

    // Should show context menu with settings option
    await expect(page.locator('text=/settings|edit/i')).toBeVisible();
  });

  test('should display server members', async ({ page }) => {
    const serverName = generateServerName();

    await createServer(page, serverName);
    await selectServer(page, serverName);

    // Should show member list with current user
    await expect(page.locator('text=/members|online/i')).toBeVisible();
  });

  test('should create server with default general channel', async ({ page }) => {
    const serverName = generateServerName();

    await createServer(page, serverName);
    await selectServer(page, serverName);

    // Should have a default general channel
    await expect(page.locator('text=/general|#/i')).toBeVisible();
  });
});

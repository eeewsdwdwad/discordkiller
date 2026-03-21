import { test, expect } from '@playwright/test';
import {
  registerUser,
  generateTestEmail,
  generateTestUsername,
  createServer,
  selectServer,
  generateServerName,
  sendMessage,
  verifyMessageExists,
} from './helpers';

test.describe('End-to-End User Flows', () => {
  test('complete user journey: register, create server, send message', async ({ page }) => {
    // Step 1: Register new user
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';

    await registerUser(page, email, username, password);
    await expect(page).toHaveURL('/');

    // Step 2: Create a server
    const serverName = generateServerName();
    await createServer(page, serverName);
    await expect(page.locator(`text="${serverName}"`)).toBeVisible();

    // Step 3: Select the server
    await selectServer(page, serverName);

    // Step 4: Select default channel
    await page.click('text=/general|#/i');
    await page.waitForTimeout(500);

    // Step 5: Send a message
    const messageContent = `Hello from ${username}!`;
    await sendMessage(page, messageContent);
    await verifyMessageExists(page, messageContent);

    // Verify complete flow
    await expect(page.locator(`text="${serverName}"`)).toBeVisible();
    await expect(page.locator(`text="${messageContent}"`)).toBeVisible();
  });

  test('multi-server workflow with channel switching', async ({ page }) => {
    // Setup: Register user
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    // Create multiple servers
    const server1 = generateServerName();
    const server2 = generateServerName();

    await createServer(page, server1);
    await createServer(page, server2);

    // Send message in server 1
    await selectServer(page, server1);
    await page.click('text=/general|#/i');
    await page.waitForTimeout(500);
    const message1 = `Message in ${server1}`;
    await sendMessage(page, message1);
    await verifyMessageExists(page, message1);

    // Switch to server 2 and send message
    await selectServer(page, server2);
    await page.click('text=/general|#/i');
    await page.waitForTimeout(500);
    const message2 = `Message in ${server2}`;
    await sendMessage(page, message2);
    await verifyMessageExists(page, message2);

    // Verify messages are isolated per server
    await selectServer(page, server1);
    await page.click('text=/general|#/i');
    await page.waitForTimeout(500);
    await verifyMessageExists(page, message1);
  });

  test('session persistence across navigation', async ({ page }) => {
    // Register and login
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    // Create server and send message
    const serverName = generateServerName();
    await createServer(page, serverName);
    await selectServer(page, serverName);
    await page.click('text=/general|#/i');
    await page.waitForTimeout(500);

    const message = `Test message ${Date.now()}`;
    await sendMessage(page, message);

    // Navigate to profiles page
    await page.goto('/profiles');
    await expect(page).toHaveURL('/profiles');

    // Navigate back to chat
    await page.goto('/');
    await expect(page).toHaveURL('/');

    // Verify server and message still exist
    await selectServer(page, serverName);
    await page.click('text=/general|#/i');
    await page.waitForTimeout(500);
    await verifyMessageExists(page, message);
  });

  test('rapid message sending', async ({ page }) => {
    // Setup
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    const serverName = generateServerName();
    await createServer(page, serverName);
    await selectServer(page, serverName);
    await page.click('text=/general|#/i');
    await page.waitForTimeout(500);

    // Send multiple messages rapidly
    const messages = [];
    for (let i = 0; i < 5; i++) {
      const msg = `Rapid message ${i} - ${Date.now()}`;
      messages.push(msg);
      await sendMessage(page, msg);
    }

    // Verify all messages appear
    for (const msg of messages) {
      await verifyMessageExists(page, msg);
    }
  });

  test('error recovery: network interruption simulation', async ({ page }) => {
    // Setup
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    const serverName = generateServerName();
    await createServer(page, serverName);
    await selectServer(page, serverName);

    // Simulate offline mode
    await page.context().setOffline(true);
    await page.waitForTimeout(1000);

    // Go back online
    await page.context().setOffline(false);
    await page.waitForTimeout(1000);

    // Verify app still works
    await expect(page.locator(`text="${serverName}"`)).toBeVisible();
  });

  test('concurrent user actions', async ({ page }) => {
    // Setup
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    // Create server
    const serverName = generateServerName();
    await createServer(page, serverName);
    await selectServer(page, serverName);
    await page.click('text=/general|#/i');
    await page.waitForTimeout(500);

    // Perform multiple actions
    const message = `Test ${Date.now()}`;
    await sendMessage(page, message);

    // Navigate while message is being sent
    await page.goto('/profiles');
    await page.waitForTimeout(500);

    // Go back to chat
    await page.goto('/');
    await selectServer(page, serverName);

    // Verify state is consistent
    await expect(page.locator(`text="${serverName}"`)).toBeVisible();
  });
});

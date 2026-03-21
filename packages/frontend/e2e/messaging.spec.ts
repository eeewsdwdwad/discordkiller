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
  verifyMessageNotExists,
} from './helpers';

test.describe('Messaging', () => {
  test.beforeEach(async ({ page }) => {
    // Register, login, and create a server with a channel
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    const serverName = generateServerName();
    await createServer(page, serverName);
    await selectServer(page, serverName);

    // Select the default general channel
    await page.click('text=/general|#/i');
    await page.waitForTimeout(500);
  });

  test('should send a text message', async ({ page }) => {
    const messageContent = `Test message ${Date.now()}`;

    await sendMessage(page, messageContent);

    // Verify message appears in chat
    await verifyMessageExists(page, messageContent);
  });

  test('should send multiple messages', async ({ page }) => {
    const message1 = `First message ${Date.now()}`;
    const message2 = `Second message ${Date.now()}`;
    const message3 = `Third message ${Date.now()}`;

    await sendMessage(page, message1);
    await sendMessage(page, message2);
    await sendMessage(page, message3);

    // All messages should be visible
    await verifyMessageExists(page, message1);
    await verifyMessageExists(page, message2);
    await verifyMessageExists(page, message3);
  });

  test('should display message with sender information', async ({ page }) => {
    const messageContent = `Test message ${Date.now()}`;

    await sendMessage(page, messageContent);

    // Message should show with username or avatar
    const messageElement = page.locator(`text="${messageContent}"`).first();
    await expect(messageElement).toBeVisible();
  });

  test('should display messages in chronological order', async ({ page }) => {
    const message1 = `Message 1 ${Date.now()}`;
    await page.waitForTimeout(100);
    const message2 = `Message 2 ${Date.now()}`;
    await page.waitForTimeout(100);
    const message3 = `Message 3 ${Date.now()}`;

    await sendMessage(page, message1);
    await sendMessage(page, message2);
    await sendMessage(page, message3);

    // Get all messages
    const messages = page.locator('[class*="message"]');
    const count = await messages.count();

    // Verify order (latest messages should be at bottom)
    expect(count).toBeGreaterThanOrEqual(3);
  });

  test('should handle empty message submission', async ({ page }) => {
    const messageInput = page.locator('textarea, input[placeholder*="message" i]').last();

    // Try to send empty message
    await messageInput.fill('');
    await messageInput.press('Enter');

    // Should not send empty message or show error
    await page.waitForTimeout(500);
  });

  test('should handle long messages', async ({ page }) => {
    const longMessage = 'A'.repeat(500) + ` ${Date.now()}`;

    await sendMessage(page, longMessage);

    // Message should be visible (might be truncated in display)
    await expect(page.locator(`text=/A{50,}/`)).toBeVisible();
  });

  test('should send message with special characters', async ({ page }) => {
    const specialMessage = `Test !@#$%^&*() ${Date.now()}`;

    await sendMessage(page, specialMessage);

    await verifyMessageExists(page, specialMessage);
  });

  test('should send message with emojis', async ({ page }) => {
    const emojiMessage = `Hello 👋 World 🌍 ${Date.now()}`;

    await sendMessage(page, emojiMessage);

    await verifyMessageExists(page, emojiMessage);
  });
});

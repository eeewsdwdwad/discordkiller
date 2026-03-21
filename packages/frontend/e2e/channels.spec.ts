import { test, expect } from '@playwright/test';
import {
  registerUser,
  generateTestEmail,
  generateTestUsername,
  createServer,
  selectServer,
  generateServerName,
  createChannel,
  selectChannel,
  generateChannelName,
} from './helpers';

test.describe('Channel Management', () => {
  test.beforeEach(async ({ page }) => {
    // Register, login, and create a server
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';
    await registerUser(page, email, username, password);

    const serverName = generateServerName();
    await createServer(page, serverName);
    await selectServer(page, serverName);
  });

  test('should display default general channel', async ({ page }) => {
    // New server should have a default general channel
    await expect(page.locator('text=/general|#/i')).toBeVisible();
  });

  test('should create a text channel', async ({ page }) => {
    const channelName = generateChannelName();

    await createChannel(page, channelName, 'TEXT');

    // Channel should appear in channel list
    await expect(page.locator(`text="${channelName}"`)).toBeVisible();
  });

  test('should create a voice channel', async ({ page }) => {
    const channelName = generateChannelName();

    await createChannel(page, channelName, 'VOICE');

    // Voice channel should appear with voice icon
    await expect(page.locator(`text="${channelName}"`)).toBeVisible();
  });

  test('should create multiple channels', async ({ page }) => {
    const channel1 = generateChannelName();
    const channel2 = generateChannelName();
    const channel3 = generateChannelName();

    await createChannel(page, channel1, 'TEXT');
    await createChannel(page, channel2, 'TEXT');
    await createChannel(page, channel3, 'VOICE');

    // All channels should be visible
    await expect(page.locator(`text="${channel1}"`)).toBeVisible();
    await expect(page.locator(`text="${channel2}"`)).toBeVisible();
    await expect(page.locator(`text="${channel3}"`)).toBeVisible();
  });

  test('should select and display channel', async ({ page }) => {
    const channelName = generateChannelName();

    await createChannel(page, channelName, 'TEXT');
    await selectChannel(page, channelName);

    // Channel name should appear in header
    await expect(page.locator(`text="${channelName}"`)).toBeVisible();

    // Message input should be visible for text channel
    await expect(page.locator('textarea, input[placeholder*="message" i]')).toBeVisible();
  });

  test('should switch between channels', async ({ page }) => {
    const channel1 = generateChannelName();
    const channel2 = generateChannelName();

    await createChannel(page, channel1, 'TEXT');
    await createChannel(page, channel2, 'TEXT');

    // Select first channel
    await selectChannel(page, channel1);
    await expect(page.locator(`text="${channel1}"`)).toBeVisible();

    // Switch to second channel
    await selectChannel(page, channel2);
    await expect(page.locator(`text="${channel2}"`)).toBeVisible();
  });

  test('should display channel type icons', async ({ page }) => {
    const textChannel = generateChannelName();
    const voiceChannel = generateChannelName();

    await createChannel(page, textChannel, 'TEXT');
    await createChannel(page, voiceChannel, 'VOICE');

    // Text channel should have # icon
    await expect(page.locator('text=/#/')).toBeVisible();

    // Voice channel should have speaker/voice icon
    await expect(page.locator('text=/🔊|🔉/')).toBeVisible();
  });

  test('should show channel list for current server only', async ({ page }) => {
    const channel1 = generateChannelName();
    await createChannel(page, channel1, 'TEXT');

    // Create second server
    const server2 = generateServerName();
    await createServer(page, server2);
    await selectServer(page, server2);

    // First server's channel should not be visible
    await expect(page.locator(`text="${channel1}"`)).not.toBeVisible();
  });
});

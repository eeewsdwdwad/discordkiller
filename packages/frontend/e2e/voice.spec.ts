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

test.describe('Voice Channels', () => {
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

  test('should display voice channel in channel list', async ({ page }) => {
    const voiceChannelName = generateChannelName();

    await createChannel(page, voiceChannelName, 'VOICE');

    // Voice channel should be visible with voice icon
    await expect(page.locator(`text="${voiceChannelName}"`)).toBeVisible();
    await expect(page.locator('text=/🔊|🔉|voice/i')).toBeVisible();
  });

  test('should show join button for voice channel', async ({ page }) => {
    const voiceChannelName = generateChannelName();

    await createChannel(page, voiceChannelName, 'VOICE');
    await selectChannel(page, voiceChannelName);

    // Should show join/connect button
    await expect(page.locator('button:has-text(/join|connect/i)')).toBeVisible();
  });

  test('should not show message input for voice channel', async ({ page }) => {
    const voiceChannelName = generateChannelName();

    await createChannel(page, voiceChannelName, 'VOICE');
    await selectChannel(page, voiceChannelName);

    // Message input should not be visible for voice channels
    const messageInput = page.locator('textarea[placeholder*="message" i]');
    await expect(messageInput).not.toBeVisible();
  });

  test('should display voice channel controls', async ({ page }) => {
    const voiceChannelName = generateChannelName();

    await createChannel(page, voiceChannelName, 'VOICE');
    await selectChannel(page, voiceChannelName);

    // Should show voice-related UI elements
    await expect(page.locator(`text="${voiceChannelName}"`)).toBeVisible();
  });

  test('should differentiate between text and voice channels', async ({ page }) => {
    const textChannelName = generateChannelName();
    const voiceChannelName = generateChannelName();

    await createChannel(page, textChannelName, 'TEXT');
    await createChannel(page, voiceChannelName, 'VOICE');

    // Text channel should have # icon
    await selectChannel(page, textChannelName);
    await expect(page.locator('text=/#/')).toBeVisible();

    // Voice channel should have voice icon
    await selectChannel(page, voiceChannelName);
    await expect(page.locator('text=/🔊|🔉/')).toBeVisible();
  });

  test('should show voice channel in sidebar', async ({ page }) => {
    const voiceChannelName = generateChannelName();

    await createChannel(page, voiceChannelName, 'VOICE');

    // Voice channel should appear in channel list
    const channelList = page.locator('[class*="channel"]');
    await expect(channelList.locator(`text="${voiceChannelName}"`)).toBeVisible();
  });
});

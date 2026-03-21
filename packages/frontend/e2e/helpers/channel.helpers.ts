import { Page, expect } from '@playwright/test';

/**
 * Helper function to create a new channel
 */
export async function createChannel(
  page: Page,
  channelName: string,
  channelType: 'TEXT' | 'VOICE' = 'TEXT'
) {
  // Look for create channel button
  const createButton = page.locator('button:has-text("+"), button[aria-label*="create channel" i]').first();
  await createButton.click();

  // Fill in channel details
  await page.fill('input[name="name"], input[placeholder*="channel" i]', channelName);

  // Select channel type if needed
  if (channelType === 'VOICE') {
    await page.click('text=/voice/i');
  }

  // Submit
  await page.click('button[type="submit"], button:has-text("Create")');

  await page.waitForTimeout(500);
}

/**
 * Helper function to select a channel
 */
export async function selectChannel(page: Page, channelName: string) {
  const channelButton = page.locator(`button:has-text("${channelName}"), a:has-text("${channelName}")`).first();
  await channelButton.click();
  await page.waitForTimeout(500);
}

/**
 * Helper function to delete a channel
 */
export async function deleteChannel(page: Page, channelName: string) {
  const channelButton = page.locator(`button:has-text("${channelName}"), a:has-text("${channelName}")`).first();
  await channelButton.click({ button: 'right' });

  await page.click('text=/delete/i');
  await page.click('button:has-text("Delete"), button:has-text("Confirm")');

  await page.waitForTimeout(500);
}

/**
 * Generate a unique channel name
 */
export function generateChannelName(): string {
  return `channel-${Date.now()}-${Math.random().toString(36).substring(7)}`;
}

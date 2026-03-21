import { Page, expect } from '@playwright/test';

/**
 * Helper function to send a message in the current channel
 */
export async function sendMessage(page: Page, content: string) {
  const messageInput = page.locator('textarea, input[placeholder*="message" i]').last();
  await messageInput.fill(content);
  await messageInput.press('Enter');

  // Wait for message to appear
  await page.waitForTimeout(500);
}

/**
 * Helper function to edit a message
 */
export async function editMessage(
  page: Page,
  originalContent: string,
  newContent: string
) {
  // Find the message and hover to show actions
  const message = page.locator(`text="${originalContent}"`).first();
  await message.hover();

  // Click edit button
  await page.click('button[aria-label*="edit" i], button:has-text("Edit")');

  // Edit the message
  const editInput = page.locator('textarea, input').last();
  await editInput.fill(newContent);
  await editInput.press('Enter');

  await page.waitForTimeout(500);
}

/**
 * Helper function to delete a message
 */
export async function deleteMessage(page: Page, content: string) {
  const message = page.locator(`text="${content}"`).first();
  await message.hover();

  await page.click('button[aria-label*="delete" i], button:has-text("Delete")');
  await page.click('button:has-text("Delete"), button:has-text("Confirm")');

  await page.waitForTimeout(500);
}

/**
 * Helper function to react to a message
 */
export async function reactToMessage(page: Page, content: string, emoji: string) {
  const message = page.locator(`text="${content}"`).first();
  await message.hover();

  await page.click('button[aria-label*="react" i], button[aria-label*="emoji" i]');

  // Select emoji from picker
  await page.click(`button:has-text("${emoji}")`);

  await page.waitForTimeout(500);
}

/**
 * Helper function to verify message exists
 */
export async function verifyMessageExists(page: Page, content: string) {
  await expect(page.locator(`text="${content}"`).first()).toBeVisible();
}

/**
 * Helper function to verify message does not exist
 */
export async function verifyMessageNotExists(page: Page, content: string) {
  await expect(page.locator(`text="${content}"`).first()).not.toBeVisible();
}

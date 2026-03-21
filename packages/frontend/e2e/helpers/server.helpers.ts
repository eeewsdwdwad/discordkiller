import { Page, expect } from '@playwright/test';

/**
 * Helper function to create a new server
 */
export async function createServer(page: Page, serverName: string) {
  // Look for create server button (usually a + icon in server list)
  const createButton = page.locator('button:has-text("+")').first();
  await createButton.click();

  // Fill in server name in modal/dialog
  await page.fill('input[name="name"], input[placeholder*="server" i]', serverName);

  // Submit the form
  await page.click('button[type="submit"], button:has-text("Create")');

  // Wait for server to be created
  await page.waitForTimeout(1000);
}

/**
 * Helper function to select a server from the server list
 */
export async function selectServer(page: Page, serverName: string) {
  const serverButton = page.locator(`button:has-text("${serverName}")`).first();
  await serverButton.click();
  await page.waitForTimeout(500);
}

/**
 * Helper function to delete a server
 */
export async function deleteServer(page: Page, serverName: string) {
  // Right-click on server or open server settings
  const serverButton = page.locator(`button:has-text("${serverName}")`).first();
  await serverButton.click({ button: 'right' });

  // Click delete option
  await page.click('text=/delete/i');

  // Confirm deletion
  await page.click('button:has-text("Delete"), button:has-text("Confirm")');

  await page.waitForTimeout(500);
}

/**
 * Helper function to leave a server
 */
export async function leaveServer(page: Page, serverName: string) {
  const serverButton = page.locator(`button:has-text("${serverName}")`).first();
  await serverButton.click({ button: 'right' });

  await page.click('text=/leave/i');
  await page.click('button:has-text("Leave"), button:has-text("Confirm")');

  await page.waitForTimeout(500);
}

/**
 * Generate a unique server name
 */
export function generateServerName(): string {
  return `Server-${Date.now()}-${Math.random().toString(36).substring(7)}`;
}

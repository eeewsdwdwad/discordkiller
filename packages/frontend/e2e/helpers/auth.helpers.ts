import { Page, expect } from '@playwright/test';

/**
 * Helper function to register a new user
 */
export async function registerUser(
  page: Page,
  email: string,
  username: string,
  password: string
) {
  await page.goto('/register');
  await page.fill('#email', email);
  await page.fill('#username', username);
  await page.fill('#password', password);
  await page.click('button[type="submit"]');

  // Wait for navigation to complete
  await page.waitForURL('/');
  await expect(page).toHaveURL('/');
}

/**
 * Helper function to login an existing user
 */
export async function loginUser(
  page: Page,
  email: string,
  password: string
) {
  await page.goto('/login');
  await page.fill('#email', email);
  await page.fill('#password', password);
  await page.click('button[type="submit"]');

  // Wait for navigation to complete
  await page.waitForURL('/');
  await expect(page).toHaveURL('/');
}

/**
 * Helper function to logout the current user
 */
export async function logoutUser(page: Page) {
  // Look for user menu or logout button
  // This may need adjustment based on actual UI implementation
  const logoutButton = page.locator('text=/log ?out/i').first();
  if (await logoutButton.isVisible()) {
    await logoutButton.click();
  }

  await page.waitForURL('/login');
  await expect(page).toHaveURL('/login');
}

/**
 * Generate a unique test user email
 */
export function generateTestEmail(): string {
  return `test-${Date.now()}-${Math.random().toString(36).substring(7)}@example.com`;
}

/**
 * Generate a unique test username
 */
export function generateTestUsername(): string {
  return `user-${Date.now()}-${Math.random().toString(36).substring(7)}`;
}

import { test, expect } from '@playwright/test';
import {
  registerUser,
  loginUser,
  logoutUser,
  generateTestEmail,
  generateTestUsername,
} from './helpers';

test.describe('Authentication Flow', () => {
  test('should display login page', async ({ page }) => {
    await page.goto('/login');

    await expect(page).toHaveURL('/login');
    await expect(page.locator('h1:has-text("Welcome back")')).toBeVisible();
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('should display register page', async ({ page }) => {
    await page.goto('/register');

    await expect(page).toHaveURL('/register');
    await expect(page.locator('h1:has-text("Create an account")')).toBeVisible();
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('#username')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('should register a new user successfully', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';

    await registerUser(page, email, username, password);

    // Should redirect to home page after successful registration
    await expect(page).toHaveURL('/');

    // Should show chat interface or welcome screen
    await expect(page.locator('text=/NEXUS|Select a server/i')).toBeVisible();
  });

  test('should show error for duplicate email registration', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';

    // Register first time
    await registerUser(page, email, username, password);

    // Logout
    await logoutUser(page);

    // Try to register again with same email
    await page.goto('/register');
    await page.fill('#email', email);
    await page.fill('#username', generateTestUsername());
    await page.fill('#password', password);
    await page.click('button[type="submit"]');

    // Should show error message
    await expect(page.locator('text=/already exists|already registered/i')).toBeVisible();
  });

  test('should login with valid credentials', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';

    // Register user first
    await registerUser(page, email, username, password);

    // Logout
    await logoutUser(page);

    // Login with same credentials
    await loginUser(page, email, password);

    // Should be on home page
    await expect(page).toHaveURL('/');
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/login');

    await page.fill('#email', 'nonexistent@example.com');
    await page.fill('#password', 'wrongpassword');
    await page.click('button[type="submit"]');

    // Should show error message
    await expect(page.locator('text=/invalid|incorrect|failed/i')).toBeVisible();

    // Should still be on login page
    await expect(page).toHaveURL('/login');
  });

  test('should logout user successfully', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';

    // Register and login
    await registerUser(page, email, username, password);

    // Logout
    await logoutUser(page);

    // Should redirect to login page
    await expect(page).toHaveURL('/login');
  });

  test('should redirect to login when accessing protected route', async ({ page }) => {
    await page.goto('/');

    // Should redirect to login page
    await expect(page).toHaveURL('/login');
  });

  test('should redirect to home when logged in user visits login page', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';

    // Register user
    await registerUser(page, email, username, password);

    // Try to visit login page
    await page.goto('/login');

    // Should redirect to home
    await expect(page).toHaveURL('/');
  });

  test('should persist session after page reload', async ({ page }) => {
    const email = generateTestEmail();
    const username = generateTestUsername();
    const password = 'TestPassword123!';

    // Register user
    await registerUser(page, email, username, password);

    // Reload page
    await page.reload();

    // Should still be logged in
    await expect(page).toHaveURL('/');
    await expect(page.locator('text=/NEXUS|Select a server/i')).toBeVisible();
  });
});

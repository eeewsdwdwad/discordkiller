import { test as base, expect } from '@playwright/test';

/**
 * Custom test fixture that provides common setup
 */
export const test = base.extend({
  // Add custom fixtures here if needed
});

export { expect };

/**
 * Common test configuration
 */
export const TEST_CONFIG = {
  DEFAULT_TIMEOUT: 30000,
  NAVIGATION_TIMEOUT: 10000,
  ACTION_TIMEOUT: 5000,
};

/**
 * Wait for network to be idle
 */
export async function waitForNetworkIdle(page: any) {
  await page.waitForLoadState('networkidle');
}

/**
 * Clear browser storage
 */
export async function clearStorage(page: any) {
  await page.context().clearCookies();
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
}

/**
 * Take a screenshot with timestamp
 */
export async function takeTimestampedScreenshot(page: any, name: string) {
  const timestamp = Date.now();
  await page.screenshot({ path: `screenshots/${name}-${timestamp}.png` });
}

/**
 * Check if element is in viewport
 */
export async function isInViewport(page: any, selector: string): Promise<boolean> {
  return await page.evaluate((sel: string) => {
    const element = document.querySelector(sel);
    if (!element) return false;

    const rect = element.getBoundingClientRect();
    return (
      rect.top >= 0 &&
      rect.left >= 0 &&
      rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
      rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
  }, selector);
}

/**
 * Scroll element into view
 */
export async function scrollIntoView(page: any, selector: string) {
  await page.evaluate((sel: string) => {
    const element = document.querySelector(sel);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, selector);
}

/**
 * Get local storage item
 */
export async function getLocalStorageItem(page: any, key: string): Promise<string | null> {
  return await page.evaluate((k: string) => {
    return localStorage.getItem(k);
  }, key);
}

/**
 * Set local storage item
 */
export async function setLocalStorageItem(page: any, key: string, value: string) {
  await page.evaluate(
    ({ k, v }: { k: string; v: string }) => {
      localStorage.setItem(k, v);
    },
    { k: key, v: value }
  );
}

/**
 * Wait for element to be stable (not animating)
 */
export async function waitForStable(page: any, selector: string) {
  await page.waitForSelector(selector, { state: 'visible' });
  await page.waitForTimeout(300); // Wait for animations
}

/**
 * Retry action with exponential backoff
 */
export async function retryWithBackoff<T>(
  action: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 1000
): Promise<T> {
  let lastError: Error | undefined;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await action();
    } catch (error) {
      lastError = error as Error;
      if (i < maxRetries - 1) {
        const delay = initialDelay * Math.pow(2, i);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}

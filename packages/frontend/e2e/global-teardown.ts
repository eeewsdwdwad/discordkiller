import { FullConfig } from '@playwright/test';

/**
 * Global teardown runs once after all tests
 * Use this for:
 * - Cleaning up test data
 * - Stopping services
 * - Generating reports
 */
async function globalTeardown(config: FullConfig) {
  console.log('🧹 Starting global teardown...');

  try {
    // Add cleanup tasks here:
    // - Clean up test database
    // - Remove test files
    // - Stop test services
    // - Generate final reports

    console.log('✅ Global teardown completed successfully!');
  } catch (error) {
    console.error('❌ Global teardown failed:', error);
    throw error;
  }
}

export default globalTeardown;

import { chromium, FullConfig } from '@playwright/test';

/**
 * Global setup runs once before all tests
 * Use this for:
 * - Starting services
 * - Database seeding
 * - Creating test users
 * - Setting up test environment
 */
async function globalSetup(config: FullConfig) {
  console.log('🚀 Starting global setup...');

  // Get base URL from config
  const baseURL = config.projects[0].use.baseURL || 'http://localhost:5173';

  // Launch browser for setup
  const browser = await chromium.launch();
  const page = await browser.newPage();

  try {
    // Wait for the app to be ready
    console.log('⏳ Waiting for application to be ready...');
    let retries = 0;
    const maxRetries = 30;

    while (retries < maxRetries) {
      try {
        await page.goto(baseURL, { timeout: 5000 });
        console.log('✅ Application is ready!');
        break;
      } catch (error) {
        retries++;
        if (retries === maxRetries) {
          throw new Error('Application failed to start within timeout');
        }
        console.log(`⏳ Waiting for app... (${retries}/${maxRetries})`);
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }

    // You can add more setup tasks here:
    // - Create test database
    // - Seed initial data
    // - Set up test users
    // - Configure test environment

    console.log('✅ Global setup completed successfully!');
  } catch (error) {
    console.error('❌ Global setup failed:', error);
    throw error;
  } finally {
    await browser.close();
  }
}

export default globalSetup;

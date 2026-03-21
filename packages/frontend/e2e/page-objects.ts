import { Page } from '@playwright/test';

/**
 * Page Object Model for Login Page
 */
export class LoginPage {
  constructor(private page: Page) {}

  // Locators
  get emailInput() {
    return this.page.locator('#email');
  }

  get passwordInput() {
    return this.page.locator('#password');
  }

  get submitButton() {
    return this.page.locator('button[type="submit"]');
  }

  get errorMessage() {
    return this.page.locator('[class*="error"], [role="alert"]');
  }

  get registerLink() {
    return this.page.locator('a[href="/register"]');
  }

  // Actions
  async goto() {
    await this.page.goto('/login');
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async getErrorText() {
    return await this.errorMessage.textContent();
  }

  async goToRegister() {
    await this.registerLink.click();
  }
}

/**
 * Page Object Model for Register Page
 */
export class RegisterPage {
  constructor(private page: Page) {}

  // Locators
  get emailInput() {
    return this.page.locator('#email');
  }

  get usernameInput() {
    return this.page.locator('#username');
  }

  get passwordInput() {
    return this.page.locator('#password');
  }

  get submitButton() {
    return this.page.locator('button[type="submit"]');
  }

  get errorMessage() {
    return this.page.locator('[class*="error"], [role="alert"]');
  }

  get loginLink() {
    return this.page.locator('a[href="/login"]');
  }

  // Actions
  async goto() {
    await this.page.goto('/register');
  }

  async register(email: string, username: string, password: string) {
    await this.emailInput.fill(email);
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async getErrorText() {
    return await this.errorMessage.textContent();
  }

  async goToLogin() {
    await this.loginLink.click();
  }
}

/**
 * Page Object Model for Chat Page
 */
export class ChatPage {
  constructor(private page: Page) {}

  // Locators
  get messageInput() {
    return this.page.locator('textarea, input[placeholder*="message" i]').last();
  }

  get serverList() {
    return this.page.locator('[class*="server-list"]');
  }

  get channelList() {
    return this.page.locator('[class*="channel-list"]');
  }

  get messageList() {
    return this.page.locator('[class*="message-list"]');
  }

  get memberList() {
    return this.page.locator('[class*="member-list"]');
  }

  // Actions
  async goto() {
    await this.page.goto('/');
  }

  async sendMessage(content: string) {
    await this.messageInput.fill(content);
    await this.messageInput.press('Enter');
  }

  async selectServer(serverName: string) {
    await this.page.locator(`button:has-text("${serverName}")`).first().click();
  }

  async selectChannel(channelName: string) {
    await this.page.locator(`button:has-text("${channelName}"), a:has-text("${channelName}")`).first().click();
  }

  async getMessage(content: string) {
    return this.page.locator(`text="${content}"`).first();
  }
}

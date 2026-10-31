import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
    this.errorMessage = page.locator('[data-test="error"]');
  }

  /**
   * Navigate to the login page
   */
  async open(): Promise<void> {
    await this.goto('/');
  }

  /**
   * Perform login action
   */
  async login(username?: string, password?: string): Promise<void> {
    if (username !== undefined && username !== '') {
      await this.usernameInput.fill(username);
    }
    if (password !== undefined && password !== '') {
      await this.passwordInput.fill(password);
    }
    await this.loginButton.click();
  }

  /**
   * Get text of the error banner
   */
  async getErrorMessage(): Promise<string> {
    return (await this.errorMessage.textContent()) || '';
  }

  /**
   * Check if error banner is visible
   */
  async isErrorVisible(): Promise<boolean> {
    return await this.errorMessage.isVisible();
  }
}

import { expect, Locator, Page } from '@playwright/test';

/**
 * Shared top navigation bar and sidebar menu present across authenticated SauceDemo pages.
 */
export class HeaderComponent {
  readonly page: Page;
  readonly shoppingCartBadge: Locator;
  readonly shoppingCartLink: Locator;
  readonly menuButton: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.shoppingCartBadge = page.getByTestId('shopping-cart-badge');
    this.shoppingCartLink = page.getByTestId('shopping-cart-link');
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
    this.logoutLink = page.getByTestId('logout-sidebar-link');
  }

  /**
   * Read the numeric badge count on the shopping cart icon, returning 0 when hidden.
   */
  async getCartCount(): Promise<number> {
    if (await this.shoppingCartBadge.isVisible()) {
      const text = await this.shoppingCartBadge.textContent();
      return text ? parseInt(text, 10) : 0;
    }
    return 0;
  }

  /**
   * Navigate to the shopping cart page.
   */
  async openCart(): Promise<void> {
    await this.shoppingCartLink.click();
  }

  /**
   * Open the sidebar navigation menu and log out of the current session.
   */
  async logout(): Promise<void> {
    await this.menuButton.click();
    await expect(this.logoutLink).toBeInViewport();
    await this.logoutLink.click();
  }
}

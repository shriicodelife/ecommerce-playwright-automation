import { Locator, Page } from '@playwright/test';
import { HeaderComponent } from '@components/HeaderComponent';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly header: HeaderComponent;
  readonly title: Locator;
  readonly cartItems: Locator;
  readonly cartItemNames: Locator;
  readonly continueShoppingButton: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.title = page.getByTestId('title');
    this.cartItems = page.getByTestId('inventory-item');
    this.cartItemNames = page.getByTestId('inventory-item-name');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
    this.checkoutButton = page.getByTestId('checkout');
  }

  /**
   * Locate a cart item row by product name
   */
  getCartItem(productName: string): Locator {
    return this.cartItems.filter({ hasText: productName });
  }

  /**
   * Remove a specific item from the cart page
   */
  async removeItem(productName: string): Promise<void> {
    await this.getCartItem(productName)
      .getByRole('button', { name: 'Remove' })
      .click();
  }

  /**
   * Get all product names currently in the cart
   */
  async getCartItemNames(): Promise<string[]> {
    return await this.cartItemNames.allTextContents();
  }

  /**
   * Return to the products catalog page
   */
  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }

  /**
   * Proceed to checkout step one
   */
  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }
}

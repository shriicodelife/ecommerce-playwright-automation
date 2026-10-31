import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {
  readonly title: Locator;
  readonly inventoryItems: Locator;
  readonly sortDropdown: Locator;
  readonly shoppingCartBadge: Locator;
  readonly shoppingCartLink: Locator;
  readonly menuButton: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.locator('[data-test="title"]');
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.shoppingCartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.shoppingCartLink = page.locator('[data-test="shopping-cart-link"]');
    this.menuButton = page.locator('#react-burger-menu-btn');
    this.logoutLink = page.locator('#logout_sidebar_link');
  }

  async isLoaded(): Promise<boolean> {
    return await this.title.isVisible();
  }

  async getTitleText(): Promise<string> {
    return (await this.title.textContent()) || '';
  }

  async getItemCount(): Promise<number> {
    return await this.inventoryItems.count();
  }

  /**
   * Add a specific product to the cart by its name
   */
  async addProductToCart(productName: string): Promise<void> {
    const productCard = this.inventoryItems.filter({ hasText: productName });
    await productCard.locator('button:has-text("Add to cart")').click();
  }

  /**
   * Remove a specific product from the cart by its name
   */
  async removeProductFromCart(productName: string): Promise<void> {
    const productCard = this.inventoryItems.filter({ hasText: productName });
    await productCard.locator('button:has-text("Remove")').click();
  }

  /**
   * Get the current count from the cart badge icon
   */
  async getCartCount(): Promise<number> {
    if (await this.shoppingCartBadge.isVisible()) {
      const text = await this.shoppingCartBadge.textContent();
      return text ? parseInt(text, 10) : 0;
    }
    return 0;
  }

  /**
   * Click the cart icon to navigate to cart
   */
  async openCart(): Promise<void> {
    await this.shoppingCartLink.click();
  }

  /**
   * Select sorting option:
   * 'az' (Name A to Z), 'za' (Name Z to A), 'lohi' (Price low to high), 'hilo' (Price high to low)
   */
  async sortBy(value: 'az' | 'za' | 'lohi' | 'hilo'): Promise<void> {
    await this.sortDropdown.selectOption(value);
  }

  /**
   * Get all product prices as numeric array
   */
  async getAllPrices(): Promise<number[]> {
    const priceElements = await this.page.locator('[data-test="inventory-item-price"]').allTextContents();
    return priceElements.map((p) => parseFloat(p.replace('$', '')));
  }

  /**
   * Get all product names in their current display order
   */
  async getAllProductNames(): Promise<string[]> {
    return await this.page.locator('[data-test="inventory-item-name"]').allTextContents();
  }

  /**
   * Logout from the application
   */
  async logout(): Promise<void> {
    await this.menuButton.click();
    await this.logoutLink.click();
  }
}

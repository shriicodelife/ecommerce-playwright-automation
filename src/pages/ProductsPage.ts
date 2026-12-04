import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {
  readonly title: Locator;
  readonly inventoryItems: Locator;
  readonly inventoryItemPrices: Locator;
  readonly inventoryItemNames: Locator;
  readonly sortDropdown: Locator;
  readonly shoppingCartBadge: Locator;
  readonly shoppingCartLink: Locator;
  readonly menuButton: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('title');
    this.inventoryItems = page.getByTestId('inventory-item');
    this.inventoryItemPrices = page.getByTestId('inventory-item-price');
    this.inventoryItemNames = page.getByTestId('inventory-item-name');
    this.sortDropdown = page.getByTestId('product-sort-container');
    this.shoppingCartBadge = page.getByTestId('shopping-cart-badge');
    this.shoppingCartLink = page.getByTestId('shopping-cart-link');
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
    this.logoutLink = page.getByTestId('logout-sidebar-link');
  }

  /**
   * Navigate directly to the inventory page (for authenticated sessions)
   */
  async open(): Promise<void> {
    await this.goto('/inventory.html');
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
   * Locate a single product card by product name
   */
  getProductCard(productName: string): Locator {
    return this.inventoryItems.filter({ hasText: productName });
  }

  /**
   * Locate the Add/Remove action button for a specific product
   */
  getProductActionButton(productName: string): Locator {
    return this.getProductCard(productName).locator('button');
  }

  /**
   * Add a specific product to the cart by its name
   */
  async addProductToCart(productName: string): Promise<void> {
    await this.getProductCard(productName)
      .getByRole('button', { name: 'Add to cart' })
      .click();
  }

  /**
   * Remove a specific product from the cart by its name
   */
  async removeProductFromCart(productName: string): Promise<void> {
    await this.getProductCard(productName)
      .getByRole('button', { name: 'Remove' })
      .click();
  }

  /**
   * Get numeric price for a specific product
   */
  async getProductPrice(productName: string): Promise<number> {
    const priceText = await this.getProductCard(productName)
      .getByTestId('inventory-item-price')
      .textContent();
    return priceText ? parseFloat(priceText.replace('$', '')) : 0;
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
    const priceElements = await this.inventoryItemPrices.allTextContents();
    return priceElements.map((p) => parseFloat(p.replace('$', '')));
  }

  /**
   * Get all product names in their current display order
   */
  async getAllProductNames(): Promise<string[]> {
    return await this.inventoryItemNames.allTextContents();
  }

  /**
   * Logout from the application
   */
  async logout(): Promise<void> {
    await this.menuButton.click();
    await expect(this.logoutLink).toBeInViewport();
    await this.logoutLink.click();
  }
}

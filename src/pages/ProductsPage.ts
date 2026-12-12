import { Locator, Page } from '@playwright/test';
import { HeaderComponent } from '@components/HeaderComponent';
import { parseAmount } from '@utils/formatters';
import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {
  readonly header: HeaderComponent;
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
    this.header = new HeaderComponent(page);
    this.title = page.getByTestId('title');
    this.inventoryItems = page.getByTestId('inventory-item');
    this.inventoryItemPrices = page.getByTestId('inventory-item-price');
    this.inventoryItemNames = page.getByTestId('inventory-item-name');
    this.sortDropdown = page.getByTestId('product-sort-container');
    this.shoppingCartBadge = this.header.shoppingCartBadge;
    this.shoppingCartLink = this.header.shoppingCartLink;
    this.menuButton = this.header.menuButton;
    this.logoutLink = this.header.logoutLink;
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
    return parseAmount(priceText);
  }

  /**
   * Get the current count from the cart badge icon
   */
  async getCartCount(): Promise<number> {
    return this.header.getCartCount();
  }

  /**
   * Click the cart icon to navigate to cart
   */
  async openCart(): Promise<void> {
    await this.header.openCart();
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
    return priceElements.map((p) => parseAmount(p));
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
    await this.header.logout();
  }
}

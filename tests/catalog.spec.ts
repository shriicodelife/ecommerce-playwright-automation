import { test, expect } from '../src/fixtures/testFixtures';
import { TEST_USERS, PRODUCTS } from '../src/utils/testData';

test.describe('Product Catalog & Inventory Tests - SauceDemo', () => {
  test.beforeEach(async ({ loginPage, productsPage }) => {
    await loginPage.open();
    await loginPage.login(TEST_USERS.STANDARD.username, TEST_USERS.STANDARD.password);
    await expect(productsPage.title).toBeVisible();
  });

  test('TC06: Should display all 6 inventory products with valid details', async ({ productsPage }) => {
    const count = await productsPage.getItemCount();
    expect(count).toBe(6);

    const names = await productsPage.getAllProductNames();
    expect(names.length).toBe(6);
    expect(names).toContain(PRODUCTS.BACKPACK);
    expect(names).toContain(PRODUCTS.BIKE_LIGHT);

    const prices = await productsPage.getAllPrices();
    expect(prices.length).toBe(6);
    prices.forEach((price) => {
      expect(price).toBeGreaterThan(0);
    });
  });

  test('TC07: Should sort products by Price (Low to High)', async ({ productsPage }) => {
    await productsPage.sortBy('lohi');

    const prices = await productsPage.getAllPrices();
    const sortedPrices = [...prices].sort((a, b) => a - b);

    expect(prices).toEqual(sortedPrices);
  });

  test('TC08: Should sort products by Price (High to Low)', async ({ productsPage }) => {
    await productsPage.sortBy('hilo');

    const prices = await productsPage.getAllPrices();
    const sortedPrices = [...prices].sort((a, b) => b - a);

    expect(prices).toEqual(sortedPrices);
  });

  test('TC09: Should sort products alphabetically (Z to A and A to Z)', async ({ productsPage }) => {
    // Sort Z to A
    await productsPage.sortBy('za');
    const namesZA = await productsPage.getAllProductNames();
    const expectedZA = [...namesZA].sort((a, b) => b.localeCompare(a));
    expect(namesZA).toEqual(expectedZA);

    // Sort A to Z
    await productsPage.sortBy('az');
    const namesAZ = await productsPage.getAllProductNames();
    const expectedAZ = [...namesAZ].sort((a, b) => a.localeCompare(b));
    expect(namesAZ).toEqual(expectedAZ);
  });

  test('TC10: Should toggle button state and cart badge when adding and removing a product', async ({ productsPage }) => {
    // Initially, cart badge should not show items
    expect(await productsPage.getCartCount()).toBe(0);

    // Add backpack
    await productsPage.addProductToCart(PRODUCTS.BACKPACK);
    expect(await productsPage.getCartCount()).toBe(1);

    // Verify button text switched to Remove
    const backpackCard = productsPage.inventoryItems.filter({ hasText: PRODUCTS.BACKPACK });
    await expect(backpackCard.locator('button')).toHaveText('Remove');

    // Remove backpack
    await productsPage.removeProductFromCart(PRODUCTS.BACKPACK);
    expect(await productsPage.getCartCount()).toBe(0);
    await expect(backpackCard.locator('button')).toHaveText('Add to cart');
  });

  test('TC11: Should correctly reflect cart count when adding multiple products', async ({ productsPage }) => {
    await productsPage.addProductToCart(PRODUCTS.BACKPACK);
    await productsPage.addProductToCart(PRODUCTS.BIKE_LIGHT);
    await productsPage.addProductToCart(PRODUCTS.ONESIE);

    expect(await productsPage.getCartCount()).toBe(3);
  });
});

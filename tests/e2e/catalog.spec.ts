import { test, expect } from '@fixtures/testFixtures';
import { PRODUCTS } from '@utils/testData';

test.describe('Product Catalog & Inventory Tests - SauceDemo', () => {
  test.beforeEach(async ({ productsPage }) => {
    // Reuses authenticated storageState from auth.setup.ts
    await productsPage.open();
    await expect(productsPage.title).toHaveText('Products');
  });

  test(
    'TC07: Should display all 6 inventory products with valid details',
    { tag: '@smoke' },
    async ({ productsPage }) => {
      await expect(productsPage.inventoryItems).toHaveCount(6);

      const names = await productsPage.getAllProductNames();
      expect(names).toHaveLength(6);
      expect(names).toContain(PRODUCTS.BACKPACK);
      expect(names).toContain(PRODUCTS.BIKE_LIGHT);

      const prices = await productsPage.getAllPrices();
      expect(prices).toHaveLength(6);
      for (const price of prices) {
        expect(price).toBeGreaterThan(0);
      }
    },
  );

  test('TC08: Should sort products by Price (Low to High)', async ({ productsPage }) => {
    await productsPage.sortBy('lohi');

    const prices = await productsPage.getAllPrices();
    const sortedPrices = [...prices].sort((a, b) => a - b);

    expect(prices).toEqual(sortedPrices);
  });

  test('TC09: Should sort products by Price (High to Low)', async ({ productsPage }) => {
    await productsPage.sortBy('hilo');

    const prices = await productsPage.getAllPrices();
    const sortedPrices = [...prices].sort((a, b) => b - a);

    expect(prices).toEqual(sortedPrices);
  });

  test('TC10: Should sort products alphabetically (Z to A and A to Z)', async ({ productsPage }) => {
    await test.step('Sort Z to A', async () => {
      await productsPage.sortBy('za');
      const namesZA = await productsPage.getAllProductNames();
      const expectedZA = [...namesZA].sort((a, b) => b.localeCompare(a));
      expect(namesZA).toEqual(expectedZA);
    });

    await test.step('Sort A to Z', async () => {
      await productsPage.sortBy('az');
      const namesAZ = await productsPage.getAllProductNames();
      const expectedAZ = [...namesAZ].sort((a, b) => a.localeCompare(b));
      expect(namesAZ).toEqual(expectedAZ);
    });
  });

  test(
    'TC11: Should toggle button state and cart badge when adding and removing a product',
    { tag: '@smoke' },
    async ({ productsPage }) => {
      await expect(productsPage.shoppingCartBadge).toBeHidden();

      await productsPage.addProductToCart(PRODUCTS.BACKPACK);
      await expect(productsPage.shoppingCartBadge).toHaveText('1');

      const backpackActionButton = productsPage.getProductActionButton(PRODUCTS.BACKPACK);
      await expect(backpackActionButton).toHaveText('Remove');

      await productsPage.removeProductFromCart(PRODUCTS.BACKPACK);
      await expect(productsPage.shoppingCartBadge).toBeHidden();
      await expect(backpackActionButton).toHaveText('Add to cart');
    },
  );

  test('TC12: Should correctly reflect cart count when adding multiple products', async ({ productsPage }) => {
    await productsPage.addProductToCart(PRODUCTS.BACKPACK);
    await productsPage.addProductToCart(PRODUCTS.BIKE_LIGHT);
    await productsPage.addProductToCart(PRODUCTS.ONESIE);

    await expect(productsPage.shoppingCartBadge).toHaveText('3');
  });
});

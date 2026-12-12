import { test, expect } from '@fixtures/testFixtures';
import { PRODUCTS } from '@utils/testData';

test.describe('Network Interception & Runtime Quality Checks', () => {
  test('NET01: Catalog remains functional when product images are blocked via page.route', async ({
    page,
    productsPage,
  }) => {
    let blockedImageCount = 0;

    await page.route('**/*.jpg', async (route) => {
      blockedImageCount += 1;
      await route.abort();
    });

    await productsPage.open();
    await expect(productsPage.title).toHaveText('Products');
    await expect(productsPage.inventoryItems).toHaveCount(6);
    expect(blockedImageCount).toBeGreaterThan(0);

    await productsPage.addProductToCart(PRODUCTS.BACKPACK);
    await expect(productsPage.shoppingCartBadge).toHaveText('1');
  });

  test('NET02: Inventory page renders unique product images with zero uncaught page errors', async ({
    page,
    productsPage,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (error) => {
      pageErrors.push(error.message);
    });

    await productsPage.open();
    await expect(productsPage.title).toHaveText('Products');

    const images = page.locator('.inventory_item_img img');
    await expect(images).toHaveCount(6);

    const srcs = await images.evaluateAll((elements) =>
      elements.map((img) => (img as HTMLImageElement).getAttribute('src') || ''),
    );

    expect(new Set(srcs).size).toBe(6);
    expect(pageErrors).toEqual([]);
  });
});

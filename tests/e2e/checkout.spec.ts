import { test, expect } from '@fixtures/testFixtures';
import { PRODUCTS, CHECKOUT_INFO, ERROR_MESSAGES } from '@utils/testData';

test.describe('Cart & End-to-End Checkout Tests - SauceDemo', () => {
  test.beforeEach(async ({ productsPage }) => {
    await productsPage.open();
    await expect(productsPage.title).toHaveText('Products');
  });

  test(
    'TC13: Should display added items in cart and allow item removal',
    { tag: '@smoke' },
    async ({ page, productsPage, cartPage }) => {
      await productsPage.addProductToCart(PRODUCTS.BACKPACK);
      await productsPage.addProductToCart(PRODUCTS.BIKE_LIGHT);
      await productsPage.openCart();

      await expect(page).toHaveURL(/\/cart\.html/);
      await expect(cartPage.title).toHaveText('Your Cart');
      await expect(cartPage.cartItems).toHaveCount(2);

      await cartPage.removeItem(PRODUCTS.BIKE_LIGHT);
      await expect(cartPage.cartItems).toHaveCount(1);
      await expect(cartPage.getCartItem(PRODUCTS.BACKPACK)).toBeVisible();
      await expect(cartPage.header.shoppingCartBadge).toHaveText('1');
    },
  );

  test('TC14: Should continue shopping from cart and preserve selected items', async ({
    page,
    productsPage,
    cartPage,
  }) => {
    await productsPage.addProductToCart(PRODUCTS.ONESIE);
    await productsPage.openCart();
    await expect(cartPage.title).toHaveText('Your Cart');

    await cartPage.continueShopping();

    await expect(page).toHaveURL(/\/inventory\.html/);
    await expect(productsPage.shoppingCartBadge).toHaveText('1');
    await expect(productsPage.getProductActionButton(PRODUCTS.ONESIE)).toHaveText('Remove');
  });

  const validationCases = [
    {
      name: 'missing first name',
      details: { lastName: CHECKOUT_INFO.VALID.lastName, postalCode: CHECKOUT_INFO.VALID.postalCode },
      expectedError: ERROR_MESSAGES.FIRST_NAME_REQUIRED,
    },
    {
      name: 'missing last name',
      details: { firstName: CHECKOUT_INFO.VALID.firstName, postalCode: CHECKOUT_INFO.VALID.postalCode },
      expectedError: ERROR_MESSAGES.LAST_NAME_REQUIRED,
    },
    {
      name: 'missing postal code',
      details: { firstName: CHECKOUT_INFO.VALID.firstName, lastName: CHECKOUT_INFO.VALID.lastName },
      expectedError: ERROR_MESSAGES.POSTAL_CODE_REQUIRED,
    },
  ];

  for (const scenario of validationCases) {
    test(`TC15: Should validate checkout form when ${scenario.name}`, async ({
      productsPage,
      cartPage,
      checkoutPage,
    }) => {
      await productsPage.addProductToCart(PRODUCTS.BACKPACK);
      await productsPage.openCart();
      await cartPage.proceedToCheckout();

      await checkoutPage.fillCustomerInfo(scenario.details);

      await expect(checkoutPage.errorMessage).toBeVisible();
      await expect(checkoutPage.errorMessage).toContainText(scenario.expectedError);
    });
  }

  test(
    'TC16: Should complete end-to-end checkout with accurate price and tax totals',
    { tag: '@smoke' },
    async ({ page, productsPage, cartPage, checkoutPage }) => {
      let expectedSubtotal = 0;

      await test.step('Add two products and capture expected prices', async () => {
        const backpackPrice = await productsPage.getProductPrice(PRODUCTS.BACKPACK);
        const lightPrice = await productsPage.getProductPrice(PRODUCTS.BIKE_LIGHT);
        expectedSubtotal = Number((backpackPrice + lightPrice).toFixed(2));

        await productsPage.addProductToCart(PRODUCTS.BACKPACK);
        await productsPage.addProductToCart(PRODUCTS.BIKE_LIGHT);
        await productsPage.openCart();
      });

      await test.step('Proceed from cart to checkout information', async () => {
        await expect(cartPage.cartItems).toHaveCount(2);
        await cartPage.proceedToCheckout();
        await expect(page).toHaveURL(/\/checkout-step-one\.html/);
        await expect(checkoutPage.title).toHaveText('Checkout: Your Information');
      });

      await test.step('Fill customer details and verify overview totals', async () => {
        await checkoutPage.fillCustomerInfo(CHECKOUT_INFO.VALID);
        await expect(page).toHaveURL(/\/checkout-step-two\.html/);
        await expect(checkoutPage.title).toHaveText('Checkout: Overview');

        const { subtotal, tax, total } = await checkoutPage.getSummaryTotals();
        expect(subtotal).toBe(expectedSubtotal);
        expect(tax).toBeGreaterThan(0);
        expect(total).toBeCloseTo(subtotal + tax, 2);
      });

      await test.step('Finish order and verify confirmation screen', async () => {
        await checkoutPage.finishOrder();
        await expect(page).toHaveURL(/\/checkout-complete\.html/);
        await expect(checkoutPage.title).toHaveText('Checkout: Complete!');
        await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
        await expect(checkoutPage.header.shoppingCartBadge).toBeHidden();
      });
    },
  );
});

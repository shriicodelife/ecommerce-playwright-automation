import { test, expect } from '@fixtures/testFixtures';
import { TEST_USERS, ERROR_MESSAGES } from '@utils/testData';

// Authentication tests must always run in a fresh unauthenticated context
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Authentication Tests - SauceDemo', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test(
    'TC01: Should login successfully with valid standard credentials',
    { tag: '@smoke' },
    async ({ page, loginPage, productsPage }) => {
      await test.step('Submit valid standard user credentials', async () => {
        await loginPage.login(TEST_USERS.STANDARD.username, TEST_USERS.STANDARD.password);
      });

      await test.step('Verify navigation to the inventory page', async () => {
        await expect(page).toHaveURL(/\/inventory\.html/);
        await expect(productsPage.title).toHaveText('Products');
      });
    },
  );

  test('TC02: Should show error when user is locked out', async ({ loginPage }) => {
    await loginPage.login(TEST_USERS.LOCKED_OUT.username, TEST_USERS.LOCKED_OUT.password);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(ERROR_MESSAGES.LOCKED_OUT);
  });

  test('TC03: Should show error for invalid username/password', async ({ loginPage }) => {
    await loginPage.login(TEST_USERS.INVALID.username, TEST_USERS.INVALID.password);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(ERROR_MESSAGES.INVALID_CREDENTIALS);
  });

  test('TC04: Should show validation error when username is empty', async ({ loginPage }) => {
    await loginPage.login('', TEST_USERS.STANDARD.password);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(ERROR_MESSAGES.USERNAME_REQUIRED);
  });

  test('TC05: Should show validation error when password is empty', async ({ loginPage }) => {
    await loginPage.login(TEST_USERS.STANDARD.username, '');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(ERROR_MESSAGES.PASSWORD_REQUIRED);
  });

  test(
    'TC06: Should allow a logged-in user to logout successfully',
    { tag: '@smoke' },
    async ({ page, loginPage, productsPage }) => {
      await loginPage.login(TEST_USERS.STANDARD.username, TEST_USERS.STANDARD.password);
      await expect(productsPage.title).toHaveText('Products');

      await productsPage.logout();

      await expect(loginPage.loginButton).toBeVisible();
      await expect(page).not.toHaveURL(/\/inventory\.html/);
    },
  );
});

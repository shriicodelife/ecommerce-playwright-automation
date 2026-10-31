import { test, expect } from '../src/fixtures/testFixtures';
import { TEST_USERS, ERROR_MESSAGES } from '../src/utils/testData';

test.describe('Authentication Tests - SauceDemo', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('TC01: Should login successfully with valid standard credentials', async ({ loginPage, productsPage }) => {
    await loginPage.login(TEST_USERS.STANDARD.username, TEST_USERS.STANDARD.password);

    await expect(productsPage.title).toBeVisible();
    expect(await productsPage.getTitleText()).toBe('Products');
    expect(productsPage.getUrl()).toContain('/inventory.html');
  });

  test('TC02: Should show error when user is locked out', async ({ loginPage }) => {
    await loginPage.login(TEST_USERS.LOCKED_OUT.username, TEST_USERS.LOCKED_OUT.password);

    await expect(loginPage.errorMessage).toBeVisible();
    const errorText = await loginPage.getErrorMessage();
    expect(errorText).toContain(ERROR_MESSAGES.LOCKED_OUT);
  });

  test('TC03: Should show error for invalid username/password', async ({ loginPage }) => {
    await loginPage.login(TEST_USERS.INVALID.username, TEST_USERS.INVALID.password);

    await expect(loginPage.errorMessage).toBeVisible();
    const errorText = await loginPage.getErrorMessage();
    expect(errorText).toContain(ERROR_MESSAGES.INVALID_CREDENTIALS);
  });

  test('TC04: Should show validation error when username is empty', async ({ loginPage }) => {
    await loginPage.login('', TEST_USERS.STANDARD.password);

    await expect(loginPage.errorMessage).toBeVisible();
    const errorText = await loginPage.getErrorMessage();
    expect(errorText).toContain(ERROR_MESSAGES.USERNAME_REQUIRED);
  });

  test('TC05: Should allow a logged-in user to logout successfully', async ({ loginPage, productsPage }) => {
    await loginPage.login(TEST_USERS.STANDARD.username, TEST_USERS.STANDARD.password);
    await expect(productsPage.title).toBeVisible();

    await productsPage.logout();

    await expect(loginPage.loginButton).toBeVisible();
    expect(loginPage.getUrl()).not.toContain('/inventory.html');
  });
});

import { Locator, Page } from '@playwright/test';
import { HeaderComponent } from '@components/HeaderComponent';
import { parseAmount } from '@utils/formatters';
import { BasePage } from './BasePage';

export interface CustomerDetails {
  firstName?: string;
  lastName?: string;
  postalCode?: string;
}

export class CheckoutPage extends BasePage {
  readonly header: HeaderComponent;
  readonly title: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly errorMessage: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly completeHeader: Locator;
  readonly completeText: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.title = page.getByTestId('title');
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.cancelButton = page.getByTestId('cancel');
    this.errorMessage = page.getByTestId('error');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
    this.completeHeader = page.getByTestId('complete-header');
    this.completeText = page.getByTestId('complete-text');
    this.backHomeButton = page.getByTestId('back-to-products');
  }

  /**
   * Fill customer information form and continue to overview
   */
  async fillCustomerInfo(details: CustomerDetails): Promise<void> {
    if (details.firstName) {
      await this.firstNameInput.fill(details.firstName);
    }
    if (details.lastName) {
      await this.lastNameInput.fill(details.lastName);
    }
    if (details.postalCode) {
      await this.postalCodeInput.fill(details.postalCode);
    }
    await this.continueButton.click();
  }

  /**
   * Extract numeric item subtotal, tax, and total from the overview step
   */
  async getSummaryTotals(): Promise<{ subtotal: number; tax: number; total: number }> {
    const [subtotalText, taxText, totalText] = await Promise.all([
      this.subtotalLabel.textContent(),
      this.taxLabel.textContent(),
      this.totalLabel.textContent(),
    ]);

    return {
      subtotal: parseAmount(subtotalText),
      tax: parseAmount(taxText),
      total: parseAmount(totalText),
    };
  }

  /**
   * Complete the order on checkout step two
   */
  async finishOrder(): Promise<void> {
    await this.finishButton.click();
  }

  /**
   * Return to products page after completing checkout
   */
  async backToProducts(): Promise<void> {
    await this.backHomeButton.click();
  }
}

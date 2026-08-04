import { type Locator, type Page, expect } from '@playwright/test';
import { type PaymentProfile } from '../data/payment-profiles';

export class CheckoutDialog {
  readonly page: Page;
  readonly dialog: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly submitButton: Locator;
  readonly successSnack: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dialog = page.getByRole('dialog').or(page.locator('.modal'));
    this.nameInput = page.locator('#name');
    this.emailInput = page.locator('#email');
    this.submitButton = page.locator('#submit-payment');
    this.successSnack = page.getByText('Thanks for your purchase.');
  }

  async openFromTotalButton(): Promise<void> {
    await this.page.getByTestId('checkout').click();
    await expect(this.nameInput).toBeVisible();
  }

  async fill(profile: PaymentProfile): Promise<void> {
    await this.nameInput.fill(profile.name);
    await this.emailInput.fill(profile.email);

    const promoCheckbox = this.page.locator('#promotion');
    if (await promoCheckbox.count()) {
      const shouldCheck = Boolean(profile.subscribeToPromo);
      if (shouldCheck) {
        await promoCheckbox.check();
      } else {
        await promoCheckbox.uncheck();
      }
    }
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }

  async pay(profile: PaymentProfile): Promise<void> {
    await this.openFromTotalButton();
    await this.fill(profile);
    await this.submit();
    await expect(this.successSnack).toBeVisible();
  }
}

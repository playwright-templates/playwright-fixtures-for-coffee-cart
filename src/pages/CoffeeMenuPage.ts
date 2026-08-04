import { type Locator, type Page, expect } from '@playwright/test';
import { type CoffeeName, toDataTestId } from '../data/coffee-catalog';

export class CoffeeMenuPage {
  readonly page: Page;
  readonly cartNav: Locator;
  readonly checkoutButton: Locator;
  readonly promoBanner: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartNav = page.getByLabel('Cart page');
    this.checkoutButton = page.getByTestId('checkout');
    this.promoBanner = page.locator('.promo');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  coffeeCup(name: CoffeeName): Locator {
    return this.page.getByTestId(toDataTestId(name));
  }

  async addCoffee(name: CoffeeName): Promise<void> {
    await this.coffeeCup(name).click();
  }

  async addCoffees(names: CoffeeName[]): Promise<void> {
    for (const name of names) {
      await this.addCoffee(name);
    }
  }

  async expectCartCount(count: number): Promise<void> {
    await expect(this.cartNav).toHaveText(`cart (${count})`);
  }

  async expectTotal(text: string): Promise<void> {
    await expect(this.checkoutButton).toHaveText(text);
  }

  async goToCart(): Promise<void> {
    await this.cartNav.click();
    await expect(this.page).toHaveURL(/\/cart/);
  }

  async acceptPromoIfVisible(): Promise<boolean> {
    if (await this.promoBanner.isVisible()) {
      await this.promoBanner.getByRole('button', { name: /Yes, of course!/i }).click();
      return true;
    }
    return false;
  }

  async declinePromoIfVisible(): Promise<boolean> {
    if (await this.promoBanner.isVisible()) {
      await this.promoBanner.getByRole('button', { name: /Nah, I'll skip\./i }).click();
      return true;
    }
    return false;
  }
}

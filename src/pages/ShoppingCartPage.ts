import { type Locator, type Page, expect } from '@playwright/test';
import { type CoffeeName } from '../data/coffee-catalog';

export class ShoppingCartPage {
  readonly page: Page;
  readonly emptyState: Locator;
  readonly checkoutButton: Locator;
  readonly menuNav: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emptyState = page.getByText('No coffee, go add some.');
    this.checkoutButton = page.getByTestId('checkout');
    this.menuNav = page.getByLabel('Menu page');
  }

  async open(): Promise<void> {
    await this.page.goto('/cart');
  }

  itemRow(name: CoffeeName): Locator {
    // Exclude the Pay component cart-preview list that stays in the DOM
    return this.page.locator('ul:not(.cart-preview) > li.list-item').filter({ hasText: name });
  }

  async expectItemVisible(name: CoffeeName): Promise<void> {
    await expect(this.itemRow(name)).toBeVisible();
  }

  async expectEmpty(): Promise<void> {
    await expect(this.emptyState).toBeVisible();
  }

  async expectTotal(text: string): Promise<void> {
    await expect(this.checkoutButton).toHaveText(text);
  }

  async removeItem(name: CoffeeName): Promise<void> {
    await this.itemRow(name).getByLabel(`Remove all ${name}`).click();
  }

  async increaseItem(name: CoffeeName): Promise<void> {
    await this.itemRow(name).getByLabel(`Add one ${name}`).click();
  }

  async decreaseItem(name: CoffeeName): Promise<void> {
    await this.itemRow(name).getByLabel(`Remove one ${name}`).click();
  }

  async backToMenu(): Promise<void> {
    await this.menuNav.click();
    await expect(this.page).toHaveURL(/\/$/);
  }
}

import { test, expect } from '@playwright/test';
import { CoffeeMenuPage } from '../../src/pages/CoffeeMenuPage';
import { CheckoutDialog } from '../../src/pages/CheckoutDialog';
import { DEFAULT_PAYER } from '../../src/data/payment-profiles';
import { asCartTotal } from '../../src/utils/money';

test.describe('Checkout', () => {
  test('completes payment and clears the cart badge', async ({ page }) => {
    const menu = new CoffeeMenuPage(page);
    const checkout = new CheckoutDialog(page);

    await menu.open();
    await menu.addCoffee('Flat White');
    await menu.expectCartCount(1);

    await checkout.pay(DEFAULT_PAYER);

    await menu.expectCartCount(0);
    await menu.expectTotal(asCartTotal(0));
    await expect(checkout.successSnack).toBeVisible();
  });
});

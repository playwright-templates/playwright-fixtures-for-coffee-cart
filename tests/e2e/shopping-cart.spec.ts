import { test, expect } from '@playwright/test';
import { CoffeeMenuPage } from '../../src/pages/CoffeeMenuPage';
import { ShoppingCartPage } from '../../src/pages/ShoppingCartPage';
import { COFFEE_CATALOG } from '../../src/data/coffee-catalog';
import { asCartTotal, asUnitTimesQty } from '../../src/utils/money';

test.describe('Shopping cart', () => {
  test('shows empty state when nothing was added', async ({ page }) => {
    const cart = new ShoppingCartPage(page);

    await cart.open();
    await cart.expectEmpty();
    // Pay / Total control is rendered only when the cart has items
    await expect(cart.checkoutButton).toHaveCount(0);
  });

  test('lists added drinks and supports quantity controls', async ({ page }) => {
    const menu = new CoffeeMenuPage(page);
    const cart = new ShoppingCartPage(page);

    await menu.open();
    await menu.addCoffee('Cappuccino');
    await menu.goToCart();

    await cart.expectItemVisible('Cappuccino');
    await expect(cart.itemRow('Cappuccino')).toContainText(
      asUnitTimesQty(COFFEE_CATALOG.Cappuccino, 1),
    );

    await cart.increaseItem('Cappuccino');
    await expect(cart.itemRow('Cappuccino')).toContainText(
      asUnitTimesQty(COFFEE_CATALOG.Cappuccino, 2),
    );
    await cart.expectTotal(asCartTotal(COFFEE_CATALOG.Cappuccino * 2));

    await cart.decreaseItem('Cappuccino');
    await cart.expectTotal(asCartTotal(COFFEE_CATALOG.Cappuccino));
  });

  test('removes an item completely', async ({ page }) => {
    const menu = new CoffeeMenuPage(page);
    const cart = new ShoppingCartPage(page);

    await menu.open();
    await menu.addCoffees(['Espresso', 'Mocha']);
    await menu.goToCart();

    await cart.removeItem('Espresso');
    await expect(cart.itemRow('Espresso')).toHaveCount(0);
    await cart.expectItemVisible('Mocha');
    await cart.expectTotal(asCartTotal(COFFEE_CATALOG.Mocha));
  });
});

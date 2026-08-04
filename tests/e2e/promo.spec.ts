import { test, expect } from '@playwright/test';
import { CoffeeMenuPage } from '../../src/pages/CoffeeMenuPage';
import { COFFEE_CATALOG } from '../../src/data/coffee-catalog';
import { asCartTotal, sumPrices } from '../../src/utils/money';

/**
 * Promo appears when cart item count hits multiples of 3 (3, 6, 9, ...).
 * Discounted Mocha costs $4 when the offer is accepted.
 */
test.describe('Lucky day promo', () => {
  test('offers discounted mocha on every 3rd item and can be accepted', async ({ page }) => {
    const menu = new CoffeeMenuPage(page);
    const basePicks = ['Espresso', 'Americano', 'Cafe Latte'] as const;
    const baseTotal = sumPrices(basePicks.map((name) => COFFEE_CATALOG[name]));

    await menu.open();
    await menu.addCoffees([...basePicks]);

    await expect(menu.promoBanner).toBeVisible();
    await expect(menu.promoBanner).toContainText('Mocha for $4');

    const accepted = await menu.acceptPromoIfVisible();
    expect(accepted).toBe(true);

    await menu.expectCartCount(4);
    await menu.expectTotal(asCartTotal(baseTotal + COFFEE_CATALOG['(Discounted) Mocha']));
  });

  test('keeps original total when promo is declined', async ({ page }) => {
    const menu = new CoffeeMenuPage(page);
    const basePicks = ['Espresso', 'Americano', 'Cafe Latte'] as const;
    const baseTotal = sumPrices(basePicks.map((name) => COFFEE_CATALOG[name]));

    await menu.open();
    await menu.addCoffees([...basePicks]);

    const declined = await menu.declinePromoIfVisible();
    expect(declined).toBe(true);

    await menu.expectCartCount(3);
    await menu.expectTotal(asCartTotal(baseTotal));
  });
});

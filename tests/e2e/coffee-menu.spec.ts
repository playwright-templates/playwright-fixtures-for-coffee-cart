import { test } from '@playwright/test';
import { CoffeeMenuPage } from '../../src/pages/CoffeeMenuPage';
import { COFFEE_CATALOG } from '../../src/data/coffee-catalog';
import { asCartTotal, sumPrices } from '../../src/utils/money';

/**
 * Starter specs intentionally create page objects inside each test.
 * Core homework: replace that boilerplate with fixtures from `tests/fixtures`.
 * `npm test` fails the fixture contract until that refactor is done.
 */
test.describe('Coffee menu', () => {
  test('adds a single espresso and updates cart badge + total', async ({ page }) => {
    const menu = new CoffeeMenuPage(page);

    await menu.open();
    await menu.addCoffee('Espresso');

    await menu.expectCartCount(1);
    await menu.expectTotal(asCartTotal(COFFEE_CATALOG.Espresso));
  });

  test('adds several drinks and shows the summed total', async ({ page }) => {
    const menu = new CoffeeMenuPage(page);
    const picks = ['Espresso', 'Americano', 'Cafe Latte'] as const;
    const expected = sumPrices(picks.map((name) => COFFEE_CATALOG[name]));

    await menu.open();
    await menu.addCoffees([...picks]);

    await menu.expectCartCount(picks.length);
    await menu.expectTotal(asCartTotal(expected));
  });
});

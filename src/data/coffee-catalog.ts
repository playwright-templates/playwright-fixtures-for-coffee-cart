/** Coffee names as shown in the UI / data-test attributes. */
export type CoffeeName =
  | 'Espresso'
  | 'Espresso Macchiato'
  | 'Cappuccino'
  | 'Mocha'
  | 'Flat White'
  | 'Americano'
  | 'Cafe Latte'
  | 'Espresso Con Panna'
  | 'Cafe Breve'
  | '(Discounted) Mocha';

/**
 * Matches Cup.vue: `item.name.replace(' ', '_')` (first space only).
 * Example: "Espresso Con Panna" → "Espresso_Con Panna".
 */
export function toDataTestId(name: CoffeeName): string {
  return name.replace(' ', '_');
}

/**
 * Catalog aligned with https://coffee-cart.app/list.json
 * Prefer these values over hard-coded numbers in assertions.
 */
export const COFFEE_CATALOG: Readonly<Record<CoffeeName, number>> = {
  Espresso: 10,
  'Espresso Macchiato': 12,
  Cappuccino: 19,
  Mocha: 8,
  'Flat White': 18,
  Americano: 7,
  'Cafe Latte': 16,
  'Espresso Con Panna': 14,
  'Cafe Breve': 15,
  '(Discounted) Mocha': 4,
};

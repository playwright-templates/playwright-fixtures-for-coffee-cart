/** Formats a unit price as shown near cart line items, e.g. `$10.00`. */
export function asMoney(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

/** Formats quantity × unit price fragment, e.g. `10.00 x 2`. */
export function asUnitTimesQty(unitPrice: number, quantity: number): string {
  return `${unitPrice.toFixed(2)} x ${quantity}`;
}

/** Formats checkout / pay button label, e.g. `Total: $29.00`. */
export function asCartTotal(amount: number): string {
  return `Total: ${asMoney(amount)}`;
}

export function sumPrices(prices: number[]): number {
  return prices.reduce((acc, n) => acc + n, 0);
}

# Assignment: Playwright fixtures on Coffee Cart

**App under test:** https://coffee-cart.app/  
**Stack:** Playwright + TypeScript  
**You already know:** Page Object Model, basic patterns, `test` / `expect`

This starter ships e2e specs that still do setup the "old" way (`new SomePage(page)` inside every test). Your goal is to introduce **custom fixtures** with `test.extend`, then refactor specs to consume them.

`npm test` runs `scripts/check-contract.mjs` first, then the Chromium specs. The contract check fails on this starter until Core is implemented.

Official reference: [Playwright Test fixtures](https://playwright.dev/docs/test-fixtures).

---

## What is already provided

| Area | Location |
|------|----------|
| Page objects | `src/pages/` — `CoffeeMenuPage`, `ShoppingCartPage`, `CheckoutDialog` |
| Catalog / payer data | `src/data/coffee-catalog.ts`, `src/data/payment-profiles.ts` |
| Money helpers | `src/utils/money.ts` |
| Specs (baseline) | `tests/e2e/*.spec.ts` |
| Fixture entrypoint (empty) | `tests/fixtures/index.ts` |

Do **not** rewrite the app under test. Work only in this repo.

`playwright.config.ts` already sets `testIdAttribute: 'data-test'` to match Coffee Cart markup.

---

## Core track (required · mid level)

### Goal

Centralize page-object construction and shared assertion data through fixtures so specs stay focused on behavior.

### Tasks

1. Implement `tests/fixtures/index.ts`:
   - `test.extend` from `@playwright/test`
   - export custom `test` and re-export `expect`
2. Add **page fixtures** (lazy — created only when a test requests them):
   - `coffeeMenu` → `CoffeeMenuPage`
   - `shoppingCart` → `ShoppingCartPage`
   - `checkout` → `CheckoutDialog`
3. Add **data fixtures** (thin wrappers around the provided modules):
   - `catalog` exposing coffee prices from `COFFEE_CATALOG`
   - `payer` exposing a payment profile from `DEFAULT_PAYER` or your own profile
   - fixtures with no dependencies may use `async ({}, use) => { ... }`
4. Refactor **all** specs under `tests/e2e/` to:
   - import `{ test, expect }` from `../fixtures` (relative path as needed)
   - use fixture parameters instead of `new …Page(page)`
   - assert totals via the `catalog` fixture + `src/utils/money.ts` (no magic numbers in specs)
   - pay with the `payer` fixture in the checkout spec
5. Keep the suite green: `npm test`
6. Keep formatting/lint clean: `npm run format:check` and `npm run lint` (or `npm run check`)

### Acceptance criteria (Core)

- [ ] `tests/fixtures` exports custom `test` from `test.extend` and re-exports `expect`
- [ ] Core fixtures exist under the required names: `coffeeMenu`, `shoppingCart`, `checkout`, `catalog`, `payer`
- [ ] No `new CoffeeMenuPage` / `new ShoppingCartPage` / `new CheckoutDialog` left in `tests/e2e`
- [ ] Specs import `test` from your fixtures module, not directly from `@playwright/test` (except inside `tests/fixtures`)
- [ ] Price / total assertions use the `catalog` fixture + money helpers
- [ ] Checkout uses the `payer` fixture
- [ ] Existing scenarios still covered (menu, cart, checkout, promo accept/decline)
- [ ] `npm test` passes: fixture contract, then Chromium specs
- [ ] `npm run lint` and `npm run format:check` pass

### Out of scope for Core

Worker-scoped fixtures, `auto: true`, `test.use` option fixtures, seeding cart state in fixtures — those belong to Advanced.

---

## Advanced track (optional)

Pick **at least two** of the items below. Document briefly in a short `NOTES.md` which ones you chose and why.

### A. State / workflow fixtures

Create fixtures that leave the app in a useful starting state, for example:

- `menuWithEspresso` — menu opened, Espresso already in cart  
- `cartReadyForPromo` — two drinks added (next add triggers the lucky-day promo)  
- `paidOrder` — one drink added and checkout completed (cart empty again)

Specs that need that state should request the fixture instead of repeating setup steps.

### B. Option fixtures (`test.use`)

Define an option such as `drinksToOrder: CoffeeName[]` with a default, then write a parameterized-style flow that reads the option via a fixture and builds the cart from it. Show at least two `test.use({ … })` overrides in different `describe` blocks.

### C. Automatic fixture

Add an `auto: true` fixture that runs for every test (even when not listed in args), for example:

- attach a short annotation / log line with the test title, **or**
- assert `baseURL` is reachable once per worker (`scope: 'worker'`), **or**
- ensure the page starts on `/` before each UI test

Explain the trade-off vs listing the fixture explicitly.

### D. Fixture composition

Build a higher-level fixture that depends on others, e.g. `checkoutFromCart` that needs `coffeeMenu` + `checkout` + `payer`, adds a configured drink, and returns helpers to finish payment. Use it from at least one spec.

### Advanced acceptance

- [ ] At least two Advanced items implemented
- [ ] Core acceptance still holds
- [ ] `NOTES.md` lists chosen items + 3–6 sentences of design rationale
- [ ] `npm test` still passes

---

## Design expectations (both tracks)

- Prefer **fixtures over fat `beforeEach`** when setup is reusable and selective.
- Keep Page Objects responsible for UI interaction; fixtures wire dependencies and state.
- Prefer Playwright locators already used in POs (`getByTestId`, `getByLabel`, …).
- Avoid over-abstraction — fixtures should remove duplication, not hide the scenario.
- Type your fixture bag (`type Fixtures = { … }`) so TypeScript helps in specs.

### Suggested fixture shape (Core)

```ts
type AppFixtures = {
  coffeeMenu: CoffeeMenuPage;
  shoppingCart: ShoppingCartPage;
  checkout: CheckoutDialog;
  catalog: typeof COFFEE_CATALOG;
  payer: PaymentProfile;
};
```

Core fixture names are required: the contract check looks for `coffeeMenu`, `shoppingCart`, `checkout`, `catalog`, and `payer`. Additional Advanced fixtures may use other names.

---

## How to submit

1. Branch: `feat/fixtures-core` (or `feat/fixtures-advanced` if you did Advanced)
2. Commit your changes with a clear message
3. Open a PR / push per course instructions
4. In the PR description: Core done? Advanced items (if any)?

## Useful app notes

- Menu: `/` · Cart: `/cart`
- Promo banner appears when the cart **count** is a multiple of 3
- Accepted promo adds `(Discounted) Mocha` for `$4`
- Checkout success text: `Thanks for your purchase.`
- Catalog source of truth mirrors https://coffee-cart.app/list.json

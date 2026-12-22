# TAQC · Playwright fixtures for Coffee Cart

Practice project for **custom Playwright Test fixtures** on [coffee-cart.app](https://coffee-cart.app/).

Page Objects, catalog data, and money helpers are already in place. Specs still construct page classes manually — your job is to move that setup into fixtures and keep the suite green.

`npm test` first checks the fixture contract, then runs the Chromium specs. On this starter the contract check fails until Core is implemented.

```bash
npm install
npx playwright install chromium
npm test
```

Lint / format:

```bash
npm run lint
npm run format
npm run check   # format:check + lint + test
```

Full requirements: **[ASSIGNMENT.md](./ASSIGNMENT.md)**.

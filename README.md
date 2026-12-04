# SauceDemo Playwright Test Automation Framework

[![Playwright Tests](https://github.com/shriicodelife/ecommerce-playwright-automation/actions/workflows/playwright.yml/badge.svg)](https://github.com/shriicodelife/ecommerce-playwright-automation/actions/workflows/playwright.yml)

A scalable, portfolio-ready end-to-end, API, and network test automation framework built with [Playwright](https://playwright.dev/) and TypeScript using the **Page Object Model (POM)** pattern, custom fixtures, and reusable authentication state.

---

## Key Features Demonstrated

- **Page Object Model (POM):** Modular page classes inheriting from `BasePage` with `testIdAttribute: 'data-test'` and role-based locators.
- **Custom Playwright Fixtures:** Dependency injection for `loginPage`, `productsPage`, `cartPage`, and `checkoutPage`.
- **Auth State Reuse (`storageState`):** Dedicated `setup` project authenticates once and reuses session state across catalog, checkout, and network suites, while auth tests explicitly reset to a clean unauthenticated context.
- **Web-First Assertions & Test Steps:** Auto-retrying Playwright assertions (`toHaveURL`, `toHaveText`, `toHaveCount`, `toBeHidden`) combined with `test.step()` and `@smoke` tags.
- **Data-Driven Validation:** Parameterized checkout form validation tests.
- **API & Network Testing:** REST CRUD assertions with Playwright's `APIRequestContext` (`request` fixture) plus request interception (`page.route()`) and runtime `pageerror` monitoring.
- **Desktop & Mobile Viewports + CI/CD:** Configured for Desktop Chrome, Firefox, Safari, and Mobile Chrome (`Pixel 5`), automated via GitHub Actions.

---

## Project Architecture

```text
ecommerce-playwright-automation/
├── .github/workflows/
│   └── playwright.yml         # CI workflow running typecheck + Desktop/Mobile Chrome tests
├── src/
│   ├── fixtures/
│   │   └── testFixtures.ts    # Custom Playwright fixtures injecting Page Objects
│   ├── pages/
│   │   ├── BasePage.ts        # Shared navigation and page helpers
│   │   ├── LoginPage.ts       # Login actions & error banner helpers
│   │   ├── ProductsPage.ts    # Catalog, sorting, product prices & cart badge actions
│   │   ├── CartPage.ts        # Cart items, removal & checkout navigation
│   │   └── CheckoutPage.ts    # Customer form, price/tax summary & order completion
│   └── utils/
│       ├── env.ts             # Environment loader (.env / CI variables with safe defaults)
│       └── testData.ts        # Test accounts, expected errors, product names & checkout data
├── tests/
│   ├── auth.setup.ts          # Setup project saving authenticated storageState
│   ├── auth.spec.ts           # Login, validation & logout tests (unauthenticated context)
│   ├── catalog.spec.ts        # Product inventory, sorting & cart badge tests
│   ├── checkout.spec.ts       # Cart management, form validation & E2E checkout tests
│   ├── api.spec.ts            # REST API tests via Playwright request fixture
│   └── network.spec.ts        # Network interception (page.route) & runtime error checks
├── .env.example               # Sample environment configuration
├── playwright.config.ts       # Global config, projects, reporters & trace/video settings
├── package.json
└── tsconfig.json
```

---

## Quick Start

### 1. Install Dependencies & Browsers
```bash
npm install
npx playwright install chromium
```

### 2. Optional Environment Configuration
Copy `.env.example` to `.env` if you want to override defaults:
```bash
cp .env.example .env
```

### 3. Run Tests
```bash
# Type-check TypeScript
npm run typecheck

# Run full suite on Desktop Chrome (runs auth setup automatically)
npm run test:chromium

# Run suite on Mobile Chrome (Pixel 5 viewport)
npm run test:mobile

# Run only @smoke tagged tests
npm run test:smoke

# Run only API tests
npm run test:api

# Run in headed mode or Playwright UI mode
npm run test:headed
npm run test:ui

# Open HTML report
npm run test:report
```

---

## Test Coverage

### Setup (`tests/auth.setup.ts`)
- Authenticates `standard_user` once and stores `playwright/.auth/user.json`.

### Authentication Suite (`tests/auth.spec.ts`)
- **TC01 (`@smoke`):** Login successfully with valid standard credentials.
- **TC02:** Error validation when user account is locked out.
- **TC03:** Error validation for invalid username/password.
- **TC04:** Field validation when username is empty.
- **TC05:** Field validation when password is empty.
- **TC06 (`@smoke`):** Clean user logout and session teardown.

### Product Catalog Suite (`tests/catalog.spec.ts`)
- **TC07 (`@smoke`):** Catalog inventory displays all 6 products with non-zero prices.
- **TC08:** Price sorting: Low to High numeric validation.
- **TC09:** Price sorting: High to Low numeric validation.
- **TC10:** Alphabetical sorting: Z to A and A to Z validation.
- **TC11 (`@smoke`):** Add/Remove button toggle state and dynamic cart badge update.
- **TC12:** Multiple items cart addition count verification.

### Cart & Checkout Suite (`tests/checkout.spec.ts`)
- **TC13 (`@smoke`):** Cart displays added items and supports item removal.
- **TC14:** Continue Shopping returns to catalog while preserving cart state.
- **TC15 (3 parameterized cases):** Checkout form validation for missing first name, last name, and postal code.
- **TC16 (`@smoke`):** End-to-end checkout verifying item subtotal, tax, total amount, and order confirmation.

### API Suite (`tests/api.spec.ts`)
- **API01 (`@smoke`):** `GET /posts/1` returns `200` and valid JSON schema.
- **API02:** `POST /posts` creates a resource and returns `201`.
- **API03:** `DELETE /posts/1` returns `200`.
- **API04:** `GET /posts/999999` returns `404` for a missing resource.

### Network & Runtime Quality Suite (`tests/network.spec.ts`)
- **NET01:** Catalog remains functional when `.jpg` assets are aborted via `page.route()`.
- **NET02:** Inventory page loads 6 unique product images with zero uncaught `pageerror` exceptions.

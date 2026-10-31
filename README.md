# SauceDemo Playwright Test Automation Framework

A scalable, maintainable test automation framework built with [Playwright](https://playwright.dev/) and TypeScript using the **Page Object Model (POM)** pattern.

---

## 🏗️ Architecture

```
ecommerce-playwright-automation/
├── src/
│   ├── pages/               # Page Object Model classes
│   │   ├── BasePage.ts      # Reusable page actions & assertions
│   │   ├── LoginPage.ts     # Login/logout interactions & error handling
│   │   ├── ProductsPage.ts  # Catalog, sorting, and cart actions
│   │   ├── CartPage.ts      # (Day 3) Shopping cart interactions
│   │   └── CheckoutPage.ts  # (Day 3) Checkout steps & order confirmation
│   ├── fixtures/
│   │   └── testFixtures.ts  # Custom Playwright fixtures injecting Page Objects
│   └── utils/
│       └── testData.ts      # Test accounts & expected error messages
├── tests/
│   ├── auth.spec.ts         # Authentication & session management test suite
│   ├── catalog.spec.ts      # Catalog, sorting & cart badge test suite
│   └── checkout.spec.ts     # (Day 3) End-to-end checkout flow test suite
├── playwright.config.ts     # Global test configuration & reporters
├── package.json
└── tsconfig.json
```

---

## ⚡ Quick Start

### 1. Install Dependencies
```bash
npm install
npx playwright install chromium
```

### 2. Run Tests
```bash
# Run all tests on Chromium
npm run test:chromium

# Run tests in headed browser mode
npm run test:headed

# Open interactive Playwright UI mode
npm run test:ui

# View HTML Test Execution Report
npm run test:report
```

---

## 📊 Current Test Coverage (11/11 Passing)

### Authentication Suite (`tests/auth.spec.ts`)
* **TC01:** Login successfully with valid standard credentials.
* **TC02:** Error validation when user account is locked out.
* **TC03:** Error validation for invalid credentials.
* **TC04:** Field validation when username is missing.
* **TC05:** Clean user logout and session teardown.

### Product Catalog Suite (`tests/catalog.spec.ts`)
* **TC06:** Catalog inventory loads all 6 products with non-zero prices and names.
* **TC07:** Price sorting: Low to High numeric validation.
* **TC08:** Price sorting: High to Low numeric validation.
* **TC09:** Alphabetical sorting: Z to A and A to Z validation.
* **TC10:** Add to cart and Remove button toggle state with dynamic badge update.
* **TC11:** Multiple items cart addition count verification.

# SauceDemo Playwright Test Automation Framework

[![Playwright Tests](https://github.com/shriicodelife/ecommerce-playwright-automation/actions/workflows/playwright.yml/badge.svg)](https://github.com/shriicodelife/ecommerce-playwright-automation/actions/workflows/playwright.yml)

A scalable end-to-end UI, REST API, and network test automation framework built with **Playwright**, **TypeScript**, **Docker**, and **GitHub Actions** using a layered **Page Object Model (POM)**, reusable UI components, typed API clients, custom fixtures, and shared authentication state.

---

## Key Features

- **Layered POM & Component Composition:** Modular page objects (`BasePage`, `LoginPage`, `ProductsPage`, `CartPage`, `CheckoutPage`) paired with a shared `HeaderComponent` for navigation, cart badge, and logout across authenticated pages.
- **Custom Playwright Fixtures:** Dependency injection via `@fixtures/testFixtures` for UI page objects (`loginPage`, `productsPage`, `cartPage`, `checkoutPage`) and API clients (`postsApi`).
- **Dedicated API Project & Typed Client:** `PostsApiClient` wraps Playwright's `APIRequestContext` and runs in an isolated `api` project without browser startup or login setup overhead.
- **Auth State Reuse (`storageState`):** `tests/setup/auth.setup.ts` authenticates once and persists `playwright/.auth/user.json` for catalog, checkout, and network suites, while auth specs explicitly reset to an unauthenticated context.
- **Web-First Assertions & Network Quality:** Auto-retrying locators, `test.step()` reporting, `@smoke` tagging, parameterized checkout validation, `page.route()` asset interception, and `pageerror` monitoring.
- **Containerized CI/CD Pipeline:** Official Playwright Docker image (`Dockerfile` + `docker-compose.yml`) wired into GitHub Actions with HTML report and failure trace/video artifact uploads.

---

## Architecture Overview

```mermaid
flowchart TB
    subgraph Tests["Test Suites (tests/)"]
        Setup["tests/setup/auth.setup.ts"]
        E2E["tests/e2e/*.spec.ts"]
        API["tests/api/*.spec.ts"]
    end

    subgraph Fixtures["Fixtures Layer (src/fixtures/)"]
        TF["testFixtures.ts"]
    end

    subgraph Domain["Domain Abstractions (src/)"]
        Pages["pages/ (BasePage, LoginPage, ProductsPage, CartPage, CheckoutPage)"]
        Comp["components/ (HeaderComponent)"]
        ApiClient["api/ (PostsApiClient)"]
    end

    subgraph Core["Shared Utilities & Config"]
        Utils["utils/ (env.ts, testData.ts, formatters.ts)"]
        Config["playwright.config.ts & tsconfig.json"]
    end

    E2E --> TF
    API --> TF
    Setup --> Pages
    TF --> Pages
    TF --> ApiClient
    Pages --> Comp
    Pages --> Utils
    ApiClient --> Utils
    Tests --> Config
```

### Project Structure

```text
ecommerce-playwright-automation/
├── .github/
│   └── workflows/
│       └── playwright.yml          # Dockerized CI workflow (API + Desktop/Mobile Chrome)
├── src/
│   ├── api/
│   │   └── PostsApiClient.ts       # Typed REST client wrapping APIRequestContext
│   ├── components/
│   │   └── HeaderComponent.ts      # Shared cart badge, cart link & sidebar logout menu
│   ├── fixtures/
│   │   └── testFixtures.ts         # Custom Playwright fixtures (Page Objects + API client)
│   ├── pages/
│   │   ├── BasePage.ts             # Shared navigation and page helpers
│   │   ├── LoginPage.ts            # Login actions & error banner helpers
│   │   ├── ProductsPage.ts         # Catalog, sorting, product prices & cart actions
│   │   ├── CartPage.ts             # Cart items, removal & checkout navigation
│   │   └── CheckoutPage.ts         # Customer form, price/tax summary & order completion
│   └── utils/
│       ├── env.ts                  # Environment loader (.env / CI variables with defaults)
│       ├── formatters.ts           # Shared currency/numeric parsing helpers
│       └── testData.ts             # Test accounts, expected errors, products & checkout data
├── tests/
│   ├── setup/
│   │   └── auth.setup.ts           # Setup project saving authenticated storageState
│   ├── api/
│   │   └── posts.spec.ts           # REST API CRUD & status tests (isolated api project)
│   └── e2e/
│       ├── auth.spec.ts            # Login, validation & logout tests (clean context)
│       ├── catalog.spec.ts         # Product inventory, sorting & cart badge tests
│       ├── checkout.spec.ts        # Cart management, form validation & E2E checkout
│       └── network.spec.ts         # Network interception (page.route) & pageerror checks
├── .dockerignore                   # Excludes local artifacts, .env & node_modules from image
├── .env.example                    # Sample environment variables
├── Dockerfile                      # Container image pinned to mcr.microsoft.com/playwright:v1.64.1-noble
├── docker-compose.yml              # Local container runner with report/result volume mounts
├── package.json                    # Test, typecheck, and Docker npm scripts
├── playwright.config.ts            # Projects (setup, api, chromium, firefox, webkit, mobile-chrome)
└── tsconfig.json                   # TypeScript config & path aliases (@api, @components, @pages, @fixtures, @utils)
```

---

## Quick Start (Local)

### 1. Install Dependencies & Browsers
```bash
npm ci
npx playwright install chromium
```

### 2. Optional Environment Configuration
Copy `.env.example` to `.env` if you want to override defaults (`BASE_URL`, `SAUCE_USERNAME`, `SAUCE_PASSWORD`, `API_BASE_URL`):
```bash
cp .env.example .env
```

### 3. Run Tests
```bash
# Type-check TypeScript
npm run typecheck

# Run API suite only (no browser launched)
npm run test:api

# Run E2E suite on Desktop Chrome (runs auth setup automatically)
npm run test:chromium

# Run E2E suite on Mobile Chrome (Pixel 5 viewport)
npm run test:mobile

# Run Desktop + Mobile Chrome E2E suites
npm run test:e2e

# Run @smoke tagged tests across API and Chromium
npm run test:smoke

# Run in headed mode or interactive Playwright UI mode
npm run test:headed
npm run test:ui

# Open HTML test report
npm run test:report
```

---

## Running with Docker

The [Dockerfile](Dockerfile) uses `mcr.microsoft.com/playwright:v1.64.1-noble` to match the locked `@playwright/test` version in `package-lock.json`, ensuring identical browser binaries locally and in CI.

### Option 1: Docker Compose (Recommended)
```bash
npm run docker:test
```
This builds the image, runs `api`, `chromium`, and `mobile-chrome` projects with `--ipc=host` and `init: true`, and mounts `./playwright-report` and `./test-results` back to your host machine.

### Option 2: Docker CLI
```bash
# Build image
npm run docker:build

# Run default suite (api + chromium + mobile-chrome)
docker run --rm --ipc=host --init \
  -e CI=true \
  -v "${PWD}/playwright-report:/app/playwright-report" \
  -v "${PWD}/test-results:/app/test-results" \
  ecommerce-playwright

# Override command to run smoke tests only
docker run --rm --ipc=host --init ecommerce-playwright npx playwright test --project=api --project=chromium --grep @smoke
```

---

## CI/CD Pipeline (GitHub Actions)

The workflow in [.github/workflows/playwright.yml](.github/workflows/playwright.yml) runs automatically on pushes to `main`, pull requests targeting `main`, and manual `workflow_dispatch` triggers:

1. **Checkout & Build:** Checks out the repository and builds the `ecommerce-playwright` Docker image (`npm ci` + `npm run typecheck` run inside the build).
2. **Containerized Test Execution:** Runs `api`, `chromium`, and `mobile-chrome` projects inside the container with `--ipc=host --init` and `CI=true` (`retries: 2`, `workers: 2`, `forbidOnly: true`).
3. **Environment Configuration:** Reads optional GitHub Actions **Variables** (`BASE_URL`, `API_BASE_URL`) and **Secrets** (`SAUCE_USERNAME`, `SAUCE_PASSWORD`) with safe defaults.
4. **Artifact Publishing:**
   - Uploads `playwright-report/` on every non-cancelled run (14-day retention).
   - Uploads `test-results/` (Playwright traces, screenshots, and videos) whenever a test fails (7-day retention).

---

## Test Coverage

| Suite | File | Scope |
| :--- | :--- | :--- |
| **Auth Setup** | `tests/setup/auth.setup.ts` | Authenticates `standard_user` once and writes `playwright/.auth/user.json`. |
| **Authentication** | `tests/e2e/auth.spec.ts` | **TC01 (`@smoke`):** Valid login · **TC02:** Locked-out user · **TC03:** Invalid credentials · **TC04–05:** Empty username/password validation · **TC06 (`@smoke`):** Logout & session teardown. |
| **Product Catalog** | `tests/e2e/catalog.spec.ts` | **TC07 (`@smoke`):** 6 products & prices · **TC08–10:** Price (`lohi`/`hilo`) & alphabetical (`za`/`az`) sorting · **TC11 (`@smoke`):** Add/Remove toggle & badge · **TC12:** Multi-item cart count. |
| **Cart & Checkout** | `tests/e2e/checkout.spec.ts` | **TC13 (`@smoke`):** Cart display & item removal · **TC14:** Continue Shopping state persistence · **TC15 (3 cases):** Parameterized customer form validation · **TC16 (`@smoke`):** End-to-end checkout subtotal, tax, total & confirmation. |
| **REST API** | `tests/api/posts.spec.ts` | **API01 (`@smoke`):** `GET /posts/1` (`200` + schema) · **API02:** `POST /posts` (`201`) · **API03:** `DELETE /posts/1` (`200`) · **API04:** `GET /posts/999999` (`404`). |
| **Network & Runtime** | `tests/e2e/network.spec.ts` | **NET01:** Catalog resilience when `.jpg` assets are aborted via `page.route()` · **NET02:** 6 unique product images loaded with zero uncaught `pageerror` exceptions. |


Jenkins webhook automation testJenkins webhook automation test

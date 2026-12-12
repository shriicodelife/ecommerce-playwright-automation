# Match the locked @playwright/test version in package-lock.json
FROM mcr.microsoft.com/playwright:v1.64.1-noble

WORKDIR /app

# Install Node dependencies separately to leverage Docker layer caching
COPY package.json package-lock.json ./
RUN npm ci

# Copy TypeScript config, Playwright config, page objects, and test suites
COPY tsconfig.json playwright.config.ts ./
COPY src ./src
COPY tests ./tests

# Verify TypeScript compiles cleanly inside the image
RUN npm run typecheck

# Default test run (override in docker run / docker compose as needed)
CMD ["npx", "playwright", "test", "--project=api", "--project=chromium", "--project=mobile-chrome"]

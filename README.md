# Playwright NopCommerce Automation

A TypeScript-based end-to-end test automation framework built with **Playwright Test**. The project demonstrates maintainable UI automation, reusable test architecture, cross-browser execution, network/API mocking, authentication state reuse, and a mock AI-assisted failure analysis layer.

> **Test application:** The current configured base URL is `https://automationexercise.com` (despite the repository name).

## Key Features

- **Page Object Model (POM):** Page classes encapsulate page interactions and keep tests readable.
- **Reusable architecture:** Base page, components, PageFactory, custom fixtures, configuration utilities, and test-data builders.
- **Environment configuration:** Loads the base URL and optional login credentials from a local `.env` file.
- **Authentication setup:** A setup project creates and saves browser authentication state for dependent browser projects.
- **Cross-browser projects:** Chromium and Firefox.
- **Parallel execution and retries:** Configured in `playwright.config.ts`.
- **Network capabilities:** Request interception, browser-level API mocking, and network-handling scenarios.
- **Standalone API testing:** Browser-free REST API tests using Playwright's `APIRequestContext` / `request` fixture.
- **Diagnostics:** HTML report, failure screenshots, and trace collection on the first retry.
- **AI-assisted failure reporting:** A custom reporter classifies failed tests, reports a confidence score, and indicates whether human review is required.

## Technology Stack

- TypeScript
- Playwright Test
- Node.js / npm
- dotenv
- GitHub Actions

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── playwright.yml
├── src/
│   ├── ai/              # Failure classification and decision components
│   ├── builders/        # Test-data builder
│   ├── components/      # Reusable UI components
│   ├── config/          # Environment and configuration
│   ├── factories/       # PageFactory
│   ├── fixtures/        # Custom Playwright fixtures
│   ├── pages/           # Page Object classes
│   ├── reporters/       # AI-assisted failure reporter
│   └── test-data/       # Test data
├── tests/
│   ├── api/             # Standalone browser-free REST API tests
│   ├── auth/            # Authentication setup
│   ├── builders/        # Builder tests
│   └── ui/              # UI, login, product, network and mocking tests
├── playwright.config.ts
├── package.json
└── tsconfig.json
```

## Getting Started

### Prerequisites

- Node.js (an active LTS release is recommended)
- npm

### 1. Clone the repository

```bash
git clone https://github.com/risht/playwright-nopcommerce-automation.git
cd playwright-nopcommerce-automation
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Copy `.env.example` to `.env` and set the values required for your test environment.

```env
BASE_URL=https://automationexercise.com
LOGIN_EMAIL=
LOGIN_PASSWORD=
```

Keep real credentials in your local `.env` file or in your CI secret store. **Never commit credentials or other secrets.**

### 4. Install Playwright browsers

```bash
npx playwright install
```

On Linux CI runners, install browser system dependencies as well:

```bash
npx playwright install --with-deps
```

## Running Tests

List the tests discovered by Playwright without executing them:

```bash
npx playwright test --list
```

Run the complete suite:

```bash
npx playwright test
```

Run standalone API tests without launching a browser:

```bash
npm run test:api
```

Run browser UI tests (Chromium and Firefox):

```bash
npm run test:ui
```

Run a specific browser project:

```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
```

Run a specific test file:

```bash
npx playwright test tests/ui/login.spec.ts
```

Open the HTML report after a run:

```bash
npx playwright show-report
```

The project configuration defines the setup, Chromium, and Firefox projects. The browser projects depend on the authentication setup project and reuse the saved storage state.

## AI-Assisted Failure Analysis

The custom reporter at `src/reporters/ai-failure-reporter.ts` processes failed tests and prints:

- Test name
- Failure category
- Confidence score and confidence level
- Whether human review is required
- Recommendation and classification reasoning

### Current implementation status

The current `MockJevAdapter` is explicitly a **mock/rule-based adapter**. It simulates AI-style classification based on failure-message patterns; it does not call a live LLM or external AI service. This keeps the adapter boundary available for a future real-model integration without presenting the current implementation as a production AI agent.

## GitHub Actions CI

Workflow: `.github/workflows/playwright.yml`

The workflow is triggered on pushes and pull requests targeting `main` or `master`, and can also be started manually using **Actions → Playwright CI → Run workflow**.

### Automatic push / pull request validation

The workflow runs two automatic jobs on pushes and pull requests:

- **Validate:** installs dependencies and runs `npx playwright test --list` to validate test discovery and configuration.
- **Standalone API tests:** runs `npm run test:api` using Playwright's request fixture. This job does **not** install or launch a browser and does not depend on the authentication setup project. Its HTML report is uploaded as `api-playwright-report`.

The API suite currently covers product catalogue retrieval, brand catalogue retrieval, product search, and missing-search-parameter validation.

### Manual browser-test job

When the workflow is manually dispatched, the `browser-tests` job:
1. Installs dependencies and Playwright browsers.
2. Runs `npm run test:ui` across Chromium and Firefox.
3. Uploads the UI Playwright HTML report as `ui-playwright-report` when available.

### External test-site limitation

The current external test site may present anti-bot verification to browser sessions running from GitHub-hosted CI. When that happens, browser tests can fail before reaching the expected application UI. This is an external test-environment restriction; it should not be misrepresented as a successful browser test run or automatically assumed to be a framework defect.

For reliable automated browser execution in CI, use a test environment that permits browser automation from the CI runner. Local browser execution and CI browser execution can behave differently because they originate from different environments and network addresses.

## Reports and Debugging

- **HTML report:** generated by Playwright's HTML reporter.
- **Screenshots:** captured on test failure according to the Playwright configuration.
- **Traces:** captured on the first retry to help investigate failures.
- **AI failure output:** printed in the test-run console by the custom reporter.

## Notes

- The repository currently has no custom npm scripts; use the `npx playwright` commands shown above.
- Keep `.env`, authentication state, and other generated files or secrets out of version control.
- Review the CI workflow's browser-test limitation when interpreting GitHub Actions results.

# tests-automation

[![Playwright Tests](https://github.com/vlasenkodaria/tests-automation/actions/workflows/playwright.yml/badge.svg)](https://github.com/vlasenkodaria/tests-automation/actions/workflows/playwright.yml)

End-to-end test suite for [demoqa.com](https://demoqa.com) built with **Playwright + TypeScript** as a senior QA portfolio project.

---

## Architecture

```
tests-automation/
├── tests/                     # All Playwright spec files
│   ├── alerts.spec.js         # Browser alerts (simple / timed / confirm / prompt)
│   ├── books.spec.js          # Book Store UI (search, navigation, detail)
│   ├── buttons.spec.js        # Click / double-click / right-click isolation
│   ├── checkboxes.spec.js     # react-checkbox-tree toggle + result DOM
│   ├── login.spec.js          # Login page (valid, invalid, edge cases)
│   ├── modalDialog.spec.js    # Small / large modals (open, close, Escape)
│   ├── pacticeForm.spec.js    # Automation Practice Form (full + validation)
│   ├── profile.spec.js        # Authenticated profile (login / logout flow)
│   ├── radiobutton.spec.js    # Radio buttons (selection, disabled, mutual exclusion)
│   ├── swaggerAPI.spec.js     # BookStore REST API (zod schema validation)
│   ├── textBoxForm.spec.js    # Text Box form (output, invalid email)
│   ├── uploadDownloadFiles.speck.js  # File upload / download
│   ├── webtables.spec.js      # Web Tables CRUD + search
│   ├── accessibility.spec.ts  # axe-core WCAG 2.1 AA checks (5 pages)
│   └── networkMocking.spec.ts # page.route() intercept + schema validation
│
├── src/
│   ├── pages/                 # Page Object Model
│   │   ├── LoginPage.ts
│   │   ├── BooksPage.ts
│   │   └── ProfilePage.ts
│   ├── fixtures/
│   │   └── index.ts           # authenticatedPage fixture (storageState reuse)
│   ├── schemas/               # zod schemas for API response validation
│   │   ├── bookSchema.ts
│   │   └── userSchema.ts
│   └── data/
│       └── testUsers.ts       # faker-generated user factory
│
├── .github/workflows/
│   └── playwright.yml         # CI: headless, sharded, 3 browsers, HTML report
│
├── playwright.config.ts       # TypeScript config: 3 projects, dotenv, CI flags
├── tsconfig.json
├── .eslintrc.json             # @typescript-eslint + eslint-plugin-playwright
├── .prettierrc
└── .env.example               # BASE_URL, TEST_USERNAME, TEST_PASSWORD
```

---

## Running locally

```bash
# Install dependencies + browsers
npm ci
npx playwright install --with-deps

# Copy config
cp .env.example .env

# Run all tests (headless by default; remove headless:true in config for headed)
npm test

# Run a specific browser
npm run test:chromium
npm run test:firefox
npm run test:webkit

# Headed, slow-motion (useful for debugging)
npm run test:headed

# Lint + type-check
npm run lint
npm run typecheck
```

---

## CI

GitHub Actions runs on every push/PR to `main`:

- **3 browsers** — Chromium, Firefox, WebKit
- **2 shards per browser** (6 parallel jobs total)
- **HTML report** uploaded as artifact (retained 30 days)
- Secrets: `BASE_URL`, `TEST_USERNAME`, `TEST_PASSWORD` (falls back to defaults for demoqa.com)

---

## Senior QA signals

| Signal | Where |
|---|---|
| TypeScript strict mode | `tsconfig.json`, all `src/` |
| ESLint playwright plugin | catches `waitForTimeout`, focused tests |
| Page Object Model | `src/pages/` — `LoginPage`, `BooksPage`, `ProfilePage` |
| Authenticated fixture | `src/fixtures/index.ts` — `storageState` session reuse |
| zod schema validation | `swaggerAPI.spec.js`, `networkMocking.spec.ts` |
| faker-generated test data | `src/data/testUsers.ts` |
| Accessibility (axe-core) | `accessibility.spec.ts` — WCAG 2.1 AA, 5 pages |
| Network mocking | `networkMocking.spec.ts` — empty list, 500 error, schema intercept |
| Multi-browser CI sharding | `.github/workflows/playwright.yml` |
| dotenv config profiles | `playwright.config.ts` + `.env.example` |

---

## About AI-assisted development

This project was generated and refined with **Claude (Anthropic)** as a coding assistant:

- Claude generated the initial test scaffolding and identified demoqa.com DOM quirks (e.g. `#result` removed on uncheck, `#promptResult` absent for null/empty input, `button.close` not present on demoqa modals).
- All generated tests were run against the live site and failures were diagnosed and fixed iteratively.
- Claude suggested the TypeScript + Page Object + CI architecture described here.
- Every test was reviewed and the final suite reflects real browser behaviour, not assumptions.

The AI saves time on boilerplate; human review catches the site-specific edge cases.

---

## Design decisions

**Why no `waitForTimeout` in most tests?** Playwright's auto-waiting handles dynamic rendering. Fixed sleeps are fragile; the few remaining ones are flagged by the ESLint rule `playwright/no-wait-for-timeout`.

**Why `Escape` to close modals?** demoqa.com's Bootstrap modals don't expose a `.close` or `[data-dismiss]` button that Playwright can click reliably; the `#closeLargeModal` and `#closeSmallModal` IDs work but the practice-form confirmation modal does not.

**Why scope `#currentAddress` to `#output`?** demoqa's text-box page has two elements sharing the same `id` (a textarea input and an output `<p>`). Playwright strict mode rejects ambiguous locators, so we scope to the output container.

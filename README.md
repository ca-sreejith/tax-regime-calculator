# Indian Tax Regime Calculator

[![Tax accuracy regression](https://github.com/ca-sreejith/tax-regime-calculator/actions/workflows/accuracy.yml/badge.svg)](https://github.com/ca-sreejith/tax-regime-calculator/actions/workflows/accuracy.yml)

A browser-based comparison of individual income tax under the old and new regimes for Tax Year 2026–27 (Income-tax Act, 2025, as amended).

**Status: development preview.** Intended for selected income scenarios, not return filing or personalised tax advice. Independent statutory reconciliation and professional review are pending.

## Features

- Three-step taxpayer profile, income and deduction entry, and tax comparison.
- Itemised computation, Indian currency formatting and printable statements.
- Responsive layouts, light/dark themes and contextual field guidance.
- Local calculation in the browser; taxpayer inputs are not transmitted by the application.

## Supported scope

| Income / calculation | Coverage |
| --- | --- |
| Salary, pension, bank interest, family pension | Ordinary taxable amounts and supported deductions |
| House property | Single property or independently verified aggregate inputs |
| Business and professional income | Ordinary taxable profit and eligible presumptive schemes |
| Capital gains and losses | Selected rate categories and unambiguous allocations |
| VDA, lottery, online gaming | Verified amounts within supported scenarios |

Complex mixed-rate surcharge, competing loss allocations, international taxation, agricultural integration, AMT, tax credits, interest and fees are not fully supported. Read [calculation scope and limitations](docs/tax-scope.md) before relying on a result.

## Run locally

Requirements: Node.js 20+ for unit tests; Python 3 or an equivalent static HTTP server to preview the site.

```sh
git clone https://github.com/ca-sreejith/tax-regime-calculator.git
cd tax-regime-calculator
python -m http.server 8000 --bind 127.0.0.1
```

Open http://localhost:8000/ in a browser. No backend or production npm dependencies are required. Serve over HTTP rather than opening the HTML file directly, because the application uses ES modules.

## Tests

```sh
npm test
npm install --no-save --package-lock=false playwright@1.56.1
npx playwright install chromium
node tests/browser.mjs
```

GitHub Actions runs the Node suite and Chromium checks. The suite includes a separate 5,760-comparison ordinary-income boundary matrix; test results demonstrate covered behaviour, not exhaustive legal correctness.

## Project structure

```text
index.html          Application markup
assets/             Base styles and responsive presentation
src/
  app.js            Browser controller and rendering
  engine.js         Regime computation orchestration
  rules/            Tax-year-specific statutory constants
  *.js              Tax calculations, input parsing and field help
tests/              Unit, expected-value and browser regression tests
docs/               Supported scope and maintenance guidance
.github/workflows/  Continuous integration
```

The tax engine is separate from the browser interface. Annual updates require a new rules configuration, amendment review and independent expected-value tests; see [maintenance guidance](docs/maintenance.md).

## Author

Designed and developed by **Sreejith S** — [LinkedIn](https://www.linkedin.com/in/casreejith/). For project defects and technical suggestions, use [GitHub issues](https://github.com/ca-sreejith/tax-regime-calculator/issues). For personal tax matters, consult a qualified tax professional.

No independent professional certification is claimed. A public repository is not in itself a grant of an open-source licence.

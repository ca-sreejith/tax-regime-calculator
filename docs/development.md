# Development guide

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

The tax engine is separate from the browser interface. Annual updates require a new rules configuration, amendment review and independent expected-value tests; see [maintenance guidance](maintenance.md).

For tax-year updates and release checks, see [maintenance guidance](maintenance.md).

# Indian Income Tax Regime Calculator

A tax technology project that translates individual income-tax provisions into an accessible, itemised comparison of India's old and new tax regimes.

**Tax year:** 2026–27 · **Framework:** Income-tax Act, 2025 · **Status:** Development preview

## Purpose

Choosing between tax regimes involves more than comparing slab rates. Deductions, exemptions, residential status, special-rate income and loss adjustments can change the outcome. This project brings supported provisions together in one structured computation, allowing users to examine the tax difference and the calculation behind it.

## What the calculator does

- Compares estimated tax liabilities under both regimes using a common taxpayer profile.
- Produces an itemised computation by income head, eligible deductions, rebate, surcharge and cess.
- Displays the difference in tax and, where supported, the additional deduction needed to reach a break-even result.
- Generates a printable computation statement, with a responsive interface and contextual explanations.
- Processes taxpayer inputs locally in the browser without transmitting them to a calculation server.

## Taxation coverage

| Income or provision | Current coverage |
| --- | --- |
| Salary, pension and ordinary other income | Applicable slabs, standard deduction, HRA, family pension and supported deductions |
| House property | Single-property and verified aggregate multi-property computation; eligible loss adjustments |
| Business and professional income | Ordinary taxable profit and eligible presumptive schemes under Section 58 |
| Capital gains | Selected scenarios under Sections 196–198, including eligible property indexation comparison |
| Special-rate income | Selected verified VDA, lottery and online gaming scenarios |
| Tax liability | Section 156 rebate, applicable surcharge and marginal relief, cess and statutory rounding |

The [detailed statutory scope](docs/tax-scope.md) explains the supported cases, eligibility requirements, exclusions and legal references.

## Validation and quality assurance

[![Tax accuracy regression](https://github.com/ca-sreejith/tax-regime-calculator/actions/workflows/accuracy.yml/badge.svg)](https://github.com/ca-sreejith/tax-regime-calculator/actions/workflows/accuracy.yml)

The validation approach includes expected-value regression tests, a separately formulated ordinary-income reference calculation, tests around statutory thresholds, malformed-input rejection and automated Chromium browser checks.

- 230 regression tests in the release-readiness suite, including a matrix of 5,760 ordinary-income tax comparisons.
- Boundary testing of slab rates, rebate and surcharge thresholds.
- Explicit rejection of identified unsupported or ambiguous inputs rather than silently approximating tax.

[View automated verification](https://github.com/ca-sreejith/tax-regime-calculator/actions). Passing tests establish behaviour within tested scenarios; they do not constitute independent statutory certification.

## Scope and professional limitations

This is a limited-scope individual tax comparison tool, not an ITR filing utility. Complex mixed-rate surcharge, competing loss allocations, international taxation, agricultural income integration, AMT, credits, interest and fees are not fully supported. Results depend on accurate inputs and independently established eligibility.

Comprehensive statutory reconciliation and independent professional review remain pending. Consult a qualified tax professional before relying on a result for filing or personal tax decisions.

## Technical approach

The calculation engine is separated from the browser interface, with tax-year-specific statutory constants and automated tests to support future annual updates. The application uses HTML, CSS and JavaScript without production npm dependencies or a backend.

[Development and testing guide](docs/development.md) · [Annual maintenance and release process](docs/maintenance.md)

## Author

Designed and developed by **Sreejith S** — [LinkedIn](https://www.linkedin.com/in/casreejith/).

For technical feedback, use [GitHub issues](https://github.com/ca-sreejith/tax-regime-calculator/issues). No independent professional certification is claimed. A public repository does not itself grant an open-source licence.

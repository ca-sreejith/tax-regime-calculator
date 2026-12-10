# Indian individual income tax comparison — development release candidate

**Scope:** Tax Year 2026–27 (Income-tax Act, 2025, as amended). This is an individual income-tax comparison before tax credits, interest and fees, not an ITR filing utility. Use independently established taxable amounts and eligibility. The static calculator does not transmit personal input data.

## Implemented and regression-tested
- Ordinary old/new regime slabs, senior citizen thresholds, standard deduction, family pension, rebate, cess, rounding, surcharge and homogeneous marginal relief.
- Rule 279 HRA for eligible accommodation and periods; other exemptions supplied as verified amounts; eligible employer NPS and Chapter VIII deduction limits, including shared preventive health check-up cap.
- Single-property and verified aggregate multi-property income (up to two eligible nil-value houses, combined let-out NAV and interest), intra-head adjustment and eligible current-year loss set-off, ordinary business and capital loss allocation when unambiguous, and independently verified eligible brought-forward balances separately for each regime.
- Section 58 presumptive computation with eligibility confirmations, turnover and cash limits. Eligibility and past elections cannot be inferred from turnover alone.
- Sections 196–198 capital gains, single-bucket basic-exemption adjustment, eligible property indexation comparison and 15% capped surcharge in supported cases.
- Section 194 verified taxable VDA gains, lottery and net online gaming income at 30%, within supported income and loss limits, including standalone Section 194 surcharge and marginal relief.
- Filing-category dates, income head reconciliation and warnings for unsupported cases. The tax-saving comparison does not establish legal eligibility to elect either regime.

## Release blockers / unsupported scenarios
Do not rely on a numerical result for cases outside the above scope. Not yet independently certified: competing capital-gain/loss allocations, property-specific annual valuation and interest eligibility (aggregate inputs require independent verification), mixed-rate marginal relief near surcharge thresholds, enhanced surcharge with dividend attribution, complex grandfathering, loss allocation affecting deposit-interest deductions, speculation/specified business/unabsorbed depreciation, nonresident special rates and treaty relief, agricultural partial integration, AMT, foreign tax credits, tax payment credits, interest and fees. Section 194 mixed losses and mixed-rate amounts above the surcharge threshold are guarded. Eligibility-sensitive deductions require independently verified amounts. No complete reconciliation with official TY 2026–27 return utilities or exhaustive amendment review has been completed.

The engine rejects identified ambiguous inputs rather than approximate a liability. This cannot detect facts that the user has not disclosed. Passing regression tests does not certify all statutory scenarios.

## Tests and maintenance
- Release-readiness regression suite adds a separate piecewise ordinary-income reference (5,760 comparisons), malformed input guards, aggregate property and standalone Section 194 boundary cases. See the GitHub Actions result for the exact commit; do not infer professional certification from passing tests.
- `npm test` — native Node regression suite (no production dependencies).
- Optional browser test: install Playwright in a development environment, install Chromium and run `node tests/browser.mjs`. GitHub Actions also runs these checks.
- Annual monetary constants live in `src/rules/ty-2026-27.js`. Unsupported years are rejected. For a new year, create and wire a separate configuration, review the applicable Act, Finance Act, Rules, amendments, notifications and transitional provisions, and rerun independent statutory boundary tests. Do not merely copy the old rates.
- Keep the existing visual design separate from tax-rule changes. Publish only after computation, browser and independent statutory reconciliation checks pass.

## Primary legal references
- Income-tax Act 2025: https://www.incometaxindia.gov.in/en/income-tax-act-202511
- Finance Act 2026: https://www.incometaxindia.gov.in/documents/d/guest/finance-act-2026-pdf-1
- Section 202: https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-202-78
- Income-tax Rules, 2026: consult Rule 279 and applicable rules as amended.

**Development branch, not a release certification.**

## V1 presentation preview
Designed and developed by **Sreejith S** — [LinkedIn](https://www.linkedin.com/in/casreejith/).

Author name, optional designation, public build provenance and profile link are maintained in `src/author.js`. The website and browser-printed report share the same author footer. The print layout includes a non-personal build-origin identifier; it is not a cryptographic signature or copy protection. Browser Print / Save as PDF does not reliably permit custom PDF metadata. No taxpayer inputs are sent to a watermark service. The theme preference alone may be stored locally. The V1 UI preview does not supersede the tax accuracy release blockers above.

### Profile validation and field help
Required residential status and valid date of birth, optional report name, explicit income-head selection or zero-income confirmation. Forward navigation checks the profile, and calculation navigation stops on input errors. Contextual help is available through keyboard-accessible question-mark buttons. The public version badge is removed; internal release tracking remains.

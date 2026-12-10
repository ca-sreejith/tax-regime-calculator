# Version 1.0 acceptance criteria

Public beta baseline: abee841d4b21243e67c9728df35ce06ee3209fcc (production branch). Deployment source must be independently confirmed in GitHub Pages or hosting settings before the beta is considered isolated in production.

Target: individual taxpayers across all five heads of income, including domestic capital transactions and business/profession cases not requiring tax audit. Audit, transfer pricing, DTAA relief, corporate/firm/LLP taxation and ITR submission are excluded.

## Implemented in this branch — development only

- Property-level calculation: classification, statutory expected rent, eligible vacancy and unrealised rent, owner-paid taxes, ownership share, eligible interest and five pre-construction instalments; aggregate self-occupied limits and intra-head netting.
- Direct domestic capital sale computation: multiple transactions, holding-period classifications, statutory consideration, eligible costs and transfer expenses, category netting. Inputs require verification. Pre-2018 equity and pre-July 2024 indexed property are explicitly rejected in direct mode.
- Regular business reconciliation from book receipts and expenses with separate verified regime-specific adjustments. Section 63 turnover screening, both cash ratio tests and non-audit confirmation. Presumptive schemes retain the existing eligibility gates.
- Audit and transfer-pricing filing categories block computation. Explicitly disclosed treaty cases are rejected by the engine.
- Rent arrears and subsequent recovery (s.23); selected verified reinvestment relief (ss.82, 85, 86); ordinary WDV depreciation without disposals, book depreciation/personal/income-tax add-backs; money gifts and compensation interest (ss.92–93).
- Tests for new calculations and browser wiring.

## Outstanding release blockers

- Property annual valuation edge cases, mixed-use and stock-in-trade treatment, interest eligibility and complete loss ordering.
- Remaining capital exemptions and automatic eligibility/deadline checks, deemed consideration, special cost and holding-period rules, grandfathered and indexed asset computation, competing loss and basic exemption allocation, mixed-rate marginal relief.
- Business depreciation involving multiple blocks in the UI, disposals, special rates and additional depreciation; further expenditure disallowances, speculation/specified business losses, unabsorbed depreciation, complete presumptive and audit eligibility history. Current regular books reconciliation requires verified adjustments; it does not compute all adjustments automatically.
- Agricultural partial integration, AMT, full applicable deductions, other special income and full regime election eligibility. Exclude international cases beyond verified scope.
- Official TY 2026–27 utility reconciliation when available, comprehensive amendment review, cross-browser and deployment checks, independent professional review.

Primary reference starting points:
- Section 21: https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-21-196
- Section 22: https://www.incometaxindia.gov.in/w/section-22-211
- Section 72: https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-72-123
- Section 58: https://wm.incometaxindia.gov.in/w/section-58-144
- Section 63 and amended Act: https://www.incometaxindia.gov.in/documents/d/guest/income_tax_act_2025_as_amended_by_fa_act_2026-pdf

Additional legal references: [Section 85](https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-85-55), [Section 33](https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-33-180), [Section 92](https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-92-109). The direct sale path still excludes pre-July 2024 property and pre-February 2018 equity; verified reinvestment amounts do not establish eligibility automatically.

## Release control

No intermediate public beta releases required. Keep feature work on the development branch, preserve the beta baseline, and publish only after the full defined scope passes the release gates. Do not merge incomplete tax logic into the production branch. Confirm the website deploys from the frozen production branch before promoting any changes. A branch alone does not change hosting configuration.

# Calculation scope and limitations

Tax Year 2026–27; individual taxpayers only. Calculations are estimates before credits, interest and fees. Eligibility-sensitive amounts must be independently established.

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

## Primary legal references
- Income-tax Act 2025: https://www.incometaxindia.gov.in/en/income-tax-act-202511
- Finance Act 2026: https://www.incometaxindia.gov.in/documents/d/guest/finance-act-2026-pdf-1
- Section 202: https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-202-78
- Income-tax Rules, 2026: consult Rule 279 and applicable rules as amended.

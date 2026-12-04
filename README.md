# Indian individual income tax comparison — development version

Tax year 2026–27 only. The calculation is a comparison, not a return filing utility or legal advice. Inputs are taxable amounts in rupees, after independently verified exemptions, transaction-specific classification and statutory eligibility. No personal data is sent by the static calculator.

## Supported scope
- Ordinary resident individual slab income, salary standard deduction, independently computed HRA/exemptions, family pension, eligible bank interest.
- Single house property; current-year ordinary business and capital losses where allocation is unambiguous. Carry-forward amounts are potential balances, subject to eligibility and filing rules.
- Section 58 presumptive amounts with eligibility attestation; the application cannot verify documents, past opt-outs, or actual vehicle ownership.
- Sections 196–198 gains and homogeneous surcharge scenarios; some mixed cases with no possible marginal relief.
- Deductions are eligible amounts, not raw spending; AMT and special eligibility conditions must be independently checked.

## Not yet supported / not certified
Mixed-rate competing loss allocation, brought-forward losses, speculation/specified business, multi-property computation, dividend attribution at enhanced surcharge, mixed-income marginal relief near thresholds, complex grandfathering, nonresident special rates and treaty relief, agricultural partial integration, AMT, foreign tax credits, tax payment credits/interest, independently computed HRA/LTA and full deduction eligibility. Do not use results for such cases. No official utility reconciliation or browser end-to-end test has been completed.

## Maintenance
Run npm test on Node 20+ (no external dependencies). Add a separate tax-year rules module, verify the applicable Act, Rules, amendments and notifications, and run independent statutory boundary tests. Unsupported years must not silently use current rates. The current configuration is a first extraction, not a claim that every annual constant has been migrated.

## Primary sources
- Income-tax Act 2025 as amended: https://www.incometaxindia.gov.in/en/income-tax-act-202511
- Finance Act 2026: https://www.incometaxindia.gov.in/documents/d/guest/finance-act-2026-pdf-1
- Section 202: https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-202-78

Development branch; not release-certified.

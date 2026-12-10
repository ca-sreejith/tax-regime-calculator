# TY 2026–27 — independent statutory reconciliation, 11 December 2026

## Evidence and limits

Tested exact commit: `38af7e2a325ac8b0d4a6a43d3846ae60f2df9f1c`. All 29 selected hypothetical individual cases matched the independently derived tax amounts in both regimes (58/58 liability comparisons). The engine was executed from the exact GitHub source using a JavaScript harness; reference calculations used independently formulated cumulative slab arithmetic, Section 156 rebate/marginal relief, applicable special-rate taxes, surcharge threshold calculations, cess and rounding, with income-head totals determined separately. This is a selected statutory comparison, not a direct comparison with the Government calculator or independent professional certification.

The [official estimator manual](https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/income-and-tax-estimator-um) requires authenticated access. The [official calculator manual](https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/income-tax-calculator-um) confirms support for the new Act and TY 2026–27, but the interactive site requires JavaScript and could not be operated in this session. No official tool outputs were obtained. Official reconciliation remains open. The Department itself treats calculator results as estimates rather than conclusive tax determinations.

## Results

All amounts in rupees; residents aged 35 unless stated otherwise. No other incomes, deductions, credits, interest or fees except as stated. Investment amounts and special income classifications assumed eligible. Expected and actual results matched in every row.

| Scenario | Expected = actual old | Expected = actual new |
| --- | ---: | ---: |
| Salary 12,75,000 | 187200 | 0 |
| Salary 15,00,000 | 257400 | 97500 |
| Salary 15,00,000 + eligible section 123 investment 1,50,000 | 210600 | 97500 |
| Salary 12,85,000, marginal relief | 190320 | 10400 |
| Ordinary taxable income 5,00,000 | 0 | 0 |
| Ordinary taxable income 5,00,010 | 13000 | 0 |
| Ordinary taxable income 12,00,010 | 179400 | 10 |
| Age 65, ordinary income 8,00,000 | 72800 | 0 |
| Age 82, ordinary income 8,00,000 | 62400 | 0 |
| Ordinary 15,00,000 + self-occupied eligible interest 2,00,000 | 210600 | 109200 |
| Ordinary 15,00,000 + let-out NAV 3,00,000 and interest 1,00,000 | 307320 | 126880 |
| Ordinary 15,00,000 + let-out NAV zero and eligible interest 3,00,000 | 210600 | 109200 |
| Ordinary 15,00,000 + qualifying equity LTCG 2,00,000 | 282750 | 118950 |
| Ordinary 15,00,000 + qualifying equity STCG 2,00,000 | 314600 | 150800 |
| Only qualifying equity LTCG 6,00,000 | 29250 | 9750 |
| Ordinary 10,00,000 + qualifying equity LTCG 2,00,000 | 126750 | 9750 |
| Ordinary 51,00,000 | 1469000 | 1227200 |
| Ordinary 1,01,00,000 | 3321500 | 3055520 |
| Ordinary 2,01,00,000 | 7055750 | 6777680 |
| Ordinary 5,01,00,000 | 19360250 | 18993000 |
| Ordinary 15,00,000 + recovered rent 1,00,000 | 294840 | 120120 |
| Eligible business turnover 20,00,000 (half eligible digital), other income 15,00,000; statutory presumptive floor 1,40,000 | 316680 | 133120 |
| Same business, actual profit 3,00,000 | 366600 | 166400 |
| Eligible profession receipts 24,00,000, other income 4,00,000; presumptive profit 12,00,000 | 304200 | 124800 |
| Regular books turnover 40,00,000, expenses 30,00,000, verified old add-back 1,00,000 and deduction 50,000; new add-back 1,00,000 | 132600 | 0 |
| Ordinary 15,00,000 + non-exempt money gifts 50,000 | 273000 | 109200 |
| Ordinary 15,00,000 + non-exempt money gifts 60,000 | 291720 | 118560 |
| Salary 15,00,000 + family pension 2,00,000 | 315120 | 124800 |
| Salary 15,00,000 + let-out expected rent 6,00,000, actual rent 5,00,000 due to eligible vacancy, paid municipal tax 20,000, eligible current interest 1,00,000 plus 20,000 prior-interest instalment | 324790 | 133330 |

## Statutory reference points

- [Finance Act 2026](https://www.incometaxindia.gov.in/documents/d/guest/finance-act-2026-pdf-1), First Schedule Part I-B; section 3 (old-regime rates, surcharge, cess).
- [Section 202](https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-202-78), new regime; [section 156](https://wmstatic-prd.incometaxindia.gov.in/documents/20117/42998/Section-156_2026-04-01_05-11-58_344893_en.pdf/415b0f0e-8826-feaa-b374-481e54d4b98e), rebate.
- [Section 19](https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-19-199), salary deductions; sections 21–23, 58, 92–93, 123, 196–198 and 516 of the 2025 Act. [Section 198](https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-198-76); [section 92](https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-92-109).
- [Latest successful native CI at tested commit](https://github.com/ca-sreejith/tax-regime-calculator/actions/runs/48642913244) — separate from this reconciliation.

## Remaining release gate

Obtain actual official calculator results on the 2025 Act / TY 2026–27 setting, use fictional inputs, compare like-for-like gross tax including cess before credits/fees, preserve output evidence with date, input details and version. Prioritise cases involving mixed special-rate surcharge, multiple losses, older property/equity grandfathering, agricultural integration, AMT, full deductions and remaining non-audit business provisions. Some are currently unsupported. Do not label V1 as complete or government-verified on the strength of these results. No production changes made in this reconciliation.

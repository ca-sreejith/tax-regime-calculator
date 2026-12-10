# Tax-year architecture and statutory numbering

## Design decision (11 December 2026)

Inspired by the explicit year registry, immutable year configurations and structural invariant tests in [anivar/india-tax-guru](https://github.com/anivar/india-tax-guru/tree/main/src/india_tax_guru/rules). This project independently implements the pattern in JavaScript; no third-party tax calculation code or rates were copied. The reference's AY 2026–27 configuration covers FY 2025–26 under the 1961 Act, whereas our TY 2026–27 covers 1 April 2026 through 31 March 2027 under the 2025 Act. Do not interchange them.

## Architecture

- `src/rules/ty-2026-27.js`: immutable configuration for the supported tax year, including statute identity, dates, slabs, rebate, surcharge, deductions, property, transaction, audit, presumptive, special-rate, gift, depreciation and rounding parameters; section map and source/review metadata.
- `src/rules/index.js`: explicit registry, structural checks, supported year discovery, and rejection of unknown years (no silent fallback).
- Engine selects the registered rules once and passes them into helpers. Standalone helpers default to the registered current year for backward compatibility. No fabricated future tax year or year selector has been published.
- Structural tests cover registry completeness, dates, slab order, immutability, age bands, surcharge caps, unsupported years, and propagation of changed configuration to calculation helpers.
- Algorithmic changes still need year-aware branches or separate versioned computation strategies and tests; a data module alone cannot accommodate substantive legal amendments. The current UI/help labels, some rule predicates, field keys, and verification messages are still year-specific. Do not register a future module until these are traced and tested.

## Annual maintenance

1. Pin the applicable Act, Finance Act, amendments, Rules, notifications and effective dates. Do not confuse tax year with assessment year.
2. Create a new complete year module with explicit values and evidence. Do not inherit earlier values implicitly.
3. Compare all substantive rules against the prior year; adapt algorithm strategies and UI labels if needed. Keep historical year rules and regression fixtures reproducible; amendments applicable to an old year require a documented correction, not a silent overwrite.
4. Validate configuration; run structural, boundary, golden expected-value, mixed-income, browser, and old-year regression tests. Compare with the applicable official estimator.
5. Only register/publish a year after scope and statutory review. Record remaining unsupported provisions and review status.

## Section reference audit (selected)

Current user-facing numbering is already mostly 2025 Act. The following are selected mappings and reference checks, not full statutory reconciliation. Legacy references should be labelled explicitly as former 1961 Act provisions and never drive the applicable law.

| Topic | 1961 Act | 2025 Act / current reference | Check |
| --- | --- | --- | --- |
| New regime | 115BAC | 202 | [Official section 202](https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-202-78) |
| Salary deductions | 16 | 19 | [Official section 19](https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-19-199) |
| Investment deduction | 80C/80CCE | 123 and Schedule XV | [Official section 123](https://www.incometaxindia.gov.in/w/section-123-92) |
| Presumptive schemes | 44AD/44ADA/44AE | 58 (consolidated) | [Official section 58](https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-58-138) |
| Audit | 44AB | 63 | [Official forms and guidance](https://www.incometaxindia.gov.in/w/faqs-on-forms-as-per-income-tax-rules-2026-1) |
| Capital gains computation | 48 | 72 | [Official section 72](https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-72-123) |
| Reinvestment relief | 54/54EC/54F | 82/85/86 respectively | [Official section 85](https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-85-55); remaining cross-references need full review |
| Special-rate equity STCG/LTCG | 111A/112A | 196/198 | [Department guidance](https://wm.incometaxindia.gov.in/w/determination-of-tax-in-certain-special-cases), [section 198](https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-198-76) |
| Other LTCG | 112 | 197 | [Section 72 cross-reference to 197(3)](https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-72-123) |
| Rebate | 87A | 156 | [Official section 155](https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-155-84), [section 198(7)](https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-198-76) |
| Special income, including winnings and VDA | 115BB/115BBJ/115BBH | 194 | [Official section 194](https://wm.incometaxindia.gov.in/w/section-194-78); individual table items must be checked |
| ITR filing | 139 | 263 | [Official section 263](https://wmstatic-prd.incometaxindia.gov.in/web/guest/w/section-263-72) |
| Rounding | 288A/288B | 516 | Statute text; full subsection audit pending |

The Department confirms the TY transition in its [new Act FAQ](https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/objective-and-scope-new-act). An [official TY 2026–27 Income and Tax Estimator manual](https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/income-and-tax-estimator-um) is now available; use the actual utility under the correct Act/TY for independent reconciliation, not AY 2026–27. This is a new release-check opportunity; no official result comparisons have yet been executed.

## Further patterns worth adopting

- Explicit regime permissions (deductions, loss set-off, election eligibility) in the applicable year rules, verified before changing computations.
- Clause-based surcharge tests, especially thresholds excluding capped special income, with golden mixed-rate scenarios. Existing mixed-rate restrictions remain in place; no third-party algorithm was copied.
- Scenario fixtures with source, input, expected liability, expected breakdown and amendment provenance; independent official utility comparison.
- Section mappings as display metadata rather than numbered internal identifiers. Current partial metadata map is not yet the sole source for labels; legacy identifiers retained for existing inputs and tests.

See [V1 acceptance criteria](v1-acceptance.md) for tax coverage and unresolved release blockers. This refactor is development-only, not a claim of full statutory accuracy.

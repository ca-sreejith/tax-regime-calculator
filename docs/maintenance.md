# Maintenance and release process

## Tax-year updates

Follow the [tax-year architecture and section reference audit](rules-architecture.md). Register only explicitly reviewed rules; never confuse AY 2026–27 (1961 Act) with TY 2026–27 (2025 Act).

1. Review the applicable Act, Finance Act, Rules, notifications, amendments and transitional provisions using primary sources.
2. Create an explicit year-specific rules module; do not silently reuse last year's constants.
3. Trace changes to the calculation modules, input guidance and expected-value fixtures.
4. Run unit tests, independent calculations, browser checks and available official utility reconciliation.
5. Record changes, unsupported cases and review status before release. A passing CI run is necessary but not sufficient for statutory accuracy.

## Development workflow

Create a focused branch and pull request. Keep tax-rule changes separate from presentation-only changes where possible. Include expected values, source references and tests for new statutory scenarios. Do not commit taxpayer data, local dependencies, credentials or generated personal reports.

## Release gates

- Supported calculation scope reviewed against current legislation and independently reconciled.
- Unsupported cases clearly documented and guarded where detectable.
- Node and browser CI pass on the exact release commit.
- Deployment, accessibility, browser compatibility and printable output checked.
- Independent professional review recorded separately.

## Privacy and attribution

Tax inputs stay in browser memory in the current application; only theme preference may be stored locally. External links are user-initiated. The author footer and print provenance are attribution, not cryptographic signatures or copy protection. Do not imply the developer is a qualified tax practitioner or offer personal tax advice through the project contact.

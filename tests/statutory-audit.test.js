import test from 'node:test';
import assert from 'node:assert/strict';
import { runTaxComparison } from '../src/engine.js';

// Targeted statutory audit fixtures, TY 2026–27.
// Expected values are independently calculated; eligibility is assumed only
// for the explicitly described scenario. Not a substitute for official utility reconciliation.
const base = { age: 30, residentialStatus: 'resident', taxYear: '2026-27' };
const salary = gross => ({ enabled: true, gross });
const capitalGains = values => ({ enabled: true, ...values });
const otherSources = values => ({ enabled: true, ...values });
const run = values => runTaxComparison({ ...base, ...values });
function taxes(result, old, nw) {
  assert.equal(result.old.finalTax, old);
  assert.equal(result.new.finalTax, nw);
}

test('audit: README salary example', () => {
  taxes(run({salary: salary(1_800_000), deductions: {sec123: 150_000, sec124_3: 50_000}}), 288_600, 150_800);
});
test('audit: new-regime rebate at salary 12.75 lakh', () => {
  taxes(run({salary: salary(1_275_000)}), 187_200, 0);
});
test('audit: new-regime marginal relief above rebate limit', () => {
  taxes(run({salary: salary(1_276_000)}), 187_510, 1_040);
});
test('audit: salary and equity LTCG above surcharge threshold', () => {
  taxes(run({salary: salary(6_000_000), capitalGains: capitalGains({ltcg198: 2_000_000})}), 2_095_670, 1_821_110);
});
test('audit: let-out property loss and inter-head cap', () => {
  const result = run({salary: salary(1_800_000), houseProperty: {enabled: true, type: 'letout', netAnnualRent: 0, interest: 300_000}});
  taxes(result, 288_600, 150_800);
  assert.equal(result.hpResult.oldHpLossSetOff, 200_000);
  assert.equal(result.hpResult.oldHpLossCarryForward, 100_000);
  assert.equal(result.hpResult.newHpLossDisallowed, 300_000);
});
test('audit: current ordinary business loss cannot offset salary', () => {
  const result = run({salary: salary(1_800_000), pgbp: {enabled: true, mode: 'normal', netProfit: -100_000}});
  taxes(result, 351_000, 150_800);
  assert.equal(result.businessLosses.oldCarryForward, 100_000);
  assert.equal(result.businessLosses.newCarryForward, 100_000);
});
test('audit: short-term capital loss can offset long-term gain', () => {
  const result = run({capitalGains: capitalGains({otherStcg: -50_000, ltcg198: 200_000})});
  taxes(result, 0, 0);
  assert.equal(result.capitalLosses.shortSetOff, 50_000);
  assert.equal(result.capitalLosses.buckets.ltcg198, 150_000);
});
test('audit: long-term capital loss cannot offset short-term gain', () => {
  const result = run({capitalGains: capitalGains({ltcg198: -50_000, stcg196: 500_000})});
  taxes(result, 39_000, 20_800);
  assert.equal(result.capitalLosses.longSetOff, 0);
  assert.equal(result.capitalLosses.longCarryForward, 50_000);
});
test('audit: brought-forward business loss cannot offset salary', () => {
  const result = run({salary: salary(1_800_000), broughtForward: {old: {eligible: true, business: 100_000}, new: {eligible: true, business: 100_000}}});
  taxes(result, 351_000, 150_800);
  assert.equal(result.broughtForward.old.remaining.business, 100_000);
  assert.equal(result.broughtForward.new.remaining.business, 100_000);
});
test('audit: section 194 lottery income and regime-specific rebate', () => {
  taxes(run({otherSources: otherSources({lotteryWinnings: 300_000, specialIncomeVerified: true})}), 80_600, 93_600);
});
const presumptive = {enabled: true, mode: '44ad', eligible: true, actualProfit: 0, turnover: 25_000_000};
test('audit: section 58 enhanced ceiling at exactly five percent cash', () => {
  const result = run({pgbp: {...presumptive, qualifyingDigital: 23_750_000, cashReceipts: 1_250_000}});
  taxes(result, 280_800, 113_100);
  assert.equal(result.businessBreakdown.old, 1_525_000);
});
test('audit: enhanced ceiling rejects cash above five percent', () => {
  assert.throws(() => run({pgbp: {...presumptive, qualifyingDigital: 23_749_999, cashReceipts: 1_250_001}}), /turnover\/cash ceiling/);
});
test('audit: ambiguous capital loss allocation is rejected', () => {
  assert.throws(() => run({capitalGains: capitalGains({otherStcg: -50_000, stcg196: 100_000, ltcg198: 200_000})}), /multiple eligible income buckets/);
});
test('audit: Bengaluru HRA at 50 percent salary ceiling', () => {
  const result = run({salary: {...salary(1_800_000), hraPeriods: [{salary: 600_000, hra: 360_000, rent: 420_000, city: 'Bengaluru', eligible: true}]}});
  taxes(result, 257_400, 150_800);
  assert.equal(result.salaryBreakdown.hraExemption, 300_000);
});
test('audit: senior self and parents health caps plus shared preventive cap', () => {
  const result = run({age: 65, salary: salary(1_800_000), deductions: {sec126Self: 48_000, sec126Parents: 47_000, parentsSenior: true, sec126SelfPreventive: 5_000, sec126ParentsPreventive: 5_000}});
  taxes(result, 317_200, 150_800);
  assert.equal(result.deductions.totalOldRaw, 100_000);
  assert.equal(result.deductions.totalNewRaw, 0);
});

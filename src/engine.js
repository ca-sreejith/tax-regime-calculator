import { computeDirectCapitalGains, computeRegularBusiness, computeOtherSourceDetails } from './transaction-computation.js';
import { getTaxRules } from './rules/index.js';
// Master Computation Engine (Income-tax Act, 2025 — Tax Year 2026–27)
// Integrates rounding, slabs, house property loss set-off, Chapter VIII deductions,
// special-rate capital gains, Sec 156 rebate, surcharge marginal relief, and exact breakeven.

import { roundSec516 } from './rounding.js';
import { computeHraExemption } from './hra.js';
import { applyBroughtForwardLosses } from './brought-forward.js';
import { netCapitalLosses, netOrdinaryBusinessLoss } from './current-losses.js';
import { computePresumptiveProfit } from './presumptive.js';
import { getStatutoryAge, getOldRegimeSlabs, getNewRegimeSlabs, computeProgressiveTax } from './tax-slabs.js';
import { computeHouseProperty } from './loss-setoff.js';
import { computeDeductions } from './deductions.js';
import { computeCapitalGainsTax } from './capital-gains.js';
import { computeRebateSec156, computeSurchargeWithMarginalRelief, rawSurchargeAmount } from './rebate-surcharge.js';

function computeSingleRegime({
  regime, // 'old' | 'new'
  isResident,
  age,
  netSalary,
  hpIncome,
  pgbpIncome,
  normalOsIncome,
  dividendIncome,
  otherStcg,
  cgInputs,
  specialIncome30=0,
  ch8DeductionRaw,
  rules
}) {
  const isNew = regime === 'new';
  const surchargeRules=rules.surcharge;
  const t=surchargeRules.thresholds;
  const r=surchargeRules.rates;
  const slabs = isNew ? getNewRegimeSlabs(rules) : getOldRegimeSlabs(age, isResident, rules);
  const basicExemptionLimit = slabs[0].limit;

  // Gross Total Income split into Normal Income (including Dividend & non-STT STCG) vs Special-Rate CG
  const cgKeys = ['stcg196','ltcg198','ltcg197Other','ltcg197PropUnindexed'];
  cgInputs = { ...cgInputs };
  const headBreakdown = {salary:netSalary,houseProperty:hpIncome,business:pgbpIncome,capitalGains:otherStcg+cgKeys.reduce((sum,k)=>sum+(cgInputs[k]||0),0),otherSources:normalOsIncome+dividendIncome,specialIncome:specialIncome30};
  const netNormalBeforeFloor = netSalary + hpIncome + pgbpIncome + normalOsIncome + dividendIncome + otherStcg;
  const grossNormalIncome = Math.max(0, netNormalBeforeFloor);
  // The single-property module provides an actual absorbed inter-head loss.
  // Where residual loss reaches one special-rate bucket, reduce that bucket.
  const residual = Math.max(0, -netNormalBeforeFloor);
  const activeCg = cgKeys.filter(k => cgInputs[k] > 0);
  if (residual > 0 && activeCg.length > 0) {
    if (activeCg.length !== 1 || activeCg[0] === 'ltcg197PropUnindexed') {
      throw new RangeError('House-property loss with multiple special-rate gains or indexed property requires manual allocation.');
    }
    const k = activeCg[0];
    cgInputs[k] = Math.max(0, cgInputs[k] - residual);
  }
  let specialCgTotal = cgKeys.reduce((sum,k) => sum + (cgInputs[k] || 0), 0);
  const specialCgBeforeRounding = specialCgTotal;

  // Chapter VIII deductions apply ONLY against normal income (cannot reduce Sec 196/197/198 CG)
  const allowedCh8 = Math.min(grossNormalIncome, Math.max(0, ch8DeductionRaw));
  const unroundedTotalIncome = Math.max(0, (grossNormalIncome - allowedCh8) + specialCgTotal + specialIncome30);
  const totalIncome = roundSec516(unroundedTotalIncome, rules);

  // Special income taxed under Section 194 does not qualify for basic-exemption offset.
  // Keep rounded buckets consistent and reject ambiguous rounding across different special rates.
  const originalSpecial30 = specialIncome30;
  if (specialIncome30 > 0 && (totalIncome < specialCgTotal+specialIncome30 || (grossNormalIncome === allowedCh8 && totalIncome!==specialCgTotal+specialIncome30))) {
    if (specialCgTotal>0) throw new RangeError('Rounding across different special-rate incomes requires manual verification.');
    specialIncome30=totalIncome;
  }
  if (totalIncome < specialCgTotal || (grossNormalIncome === allowedCh8 && specialCgTotal > 0 && totalIncome !== specialCgTotal+specialIncome30)) {
    const active = cgKeys.filter(k => cgInputs[k] > 0);
    if (active.length !== 1 || active[0] === 'ltcg197PropUnindexed') throw new RangeError('Rounding across special-rate buckets requires manual allocation.');
    cgInputs[active[0]] -= specialCgTotal - totalIncome;
    specialCgTotal = totalIncome;
  }
  const taxableNormalIncome = Math.max(0, totalIncome - specialCgTotal - specialIncome30);
  if (specialIncome30>0 && totalIncome>t[0] && (taxableNormalIncome>0 || specialCgTotal>0)) throw new RangeError('Mixed Section 194 income above the surcharge threshold requires manual verification.');
  const specialTax30=specialIncome30*rules.specialIncomeRate;
  if (isResident && taxableNormalIncome+specialIncome30 < basicExemptionLimit && cgKeys.filter(k => cgInputs[k] > 0).length > 1) {
    throw new RangeError('Multiple special-rate gains with unused basic exemption require verified allocation.');
  }

  // 1. Progressive slab tax on normal income
  const { tax: normalTax, breakdown: slabBreakdown } = computeProgressiveTax(taxableNormalIncome, slabs);

  // 2. Special-rate Capital Gains tax (Sec 196, 197, 198)
  const cgResult = computeCapitalGainsTax({
    isResident,
    basicExemptionLimit,
    normalTaxableIncome: taxableNormalIncome+specialIncome30,
    ...cgInputs
  }, rules);

  // 3. Section 156 Tax Rebate & Marginal Relief
  const rebateResult = computeRebateSec156({
    isResident,
    regime,
    totalIncome,
    normalTax,
    specialCgTax: cgResult.totalSpecialCgTax+specialTax30,
    tax198: cgResult.tax198
  }, rules);

  // 4. Split post-rebate tax into uncapped normal tax vs 15%-capped tax (Dividend + Sec 196/197/198 CG)
  const netNormalAndDivTax = Math.max(0, rebateResult.taxAfterRebate - cgResult.totalSpecialCgTax - specialTax30);
  let dividendTaxShare = 0;
  if (taxableNormalIncome > 0 && dividendIncome > 0 && netNormalAndDivTax > 0) {
    const taxableDividend = Math.min(taxableNormalIncome, dividendIncome);
    dividendTaxShare = netNormalAndDivTax * (taxableDividend / taxableNormalIncome);
  }
  const uncappedNormalTaxNet = Math.max(0, netNormalAndDivTax - dividendTaxShare)+specialTax30;
  const cappedTaxNet = dividendTaxShare + cgResult.totalSpecialCgTax;

  // Exact threshold reconstruction for homogeneous income only. Mixed income
  // surcharge/marginal relief is deliberately unsupported pending official validation.
  const pureSpecial = specialCgTotal > 0 && taxableNormalIncome === 0;
  const pureDividend = dividendIncome > 0 && taxableNormalIncome <= dividendIncome && specialCgTotal === 0 && grossNormalIncome === dividendIncome;
  const pureSection194 = specialIncome30 > 0 && taxableNormalIncome === 0 && specialCgTotal === 0;
  const pureOrdinary = specialCgTotal === 0 && dividendIncome === 0 && specialIncome30 === 0;
  const uncappedIncome = Math.max(0, totalIncome - specialCgTotal - dividendIncome);
  const homogeneous = pureSection194 || pureOrdinary || pureDividend || (pureSpecial && cgKeys.filter(k => cgInputs[k] > 0).length === 1 && !cgInputs.ltcg197PropUnindexed);
  // For mixed CG without dividend or grandfathering, allow cases where relief
  // provably cannot apply: even a zero threshold tax cannot reduce liability.
  // Near a threshold, keep the explicit manual-verification guard.
  let noReliefPossible = false;
  if (totalIncome > t[0] && !homogeneous) {
    const thresholds = [t[0],t[1]];
    if (uncappedIncome > t[2]) thresholds.push(t[2]);
    if (!isNew && uncappedIncome > t[3]) thresholds.push(t[3]);
    const threshold = thresholds.reverse().find(t => totalIncome > t);
    const raw = rawSurchargeAmount(totalIncome,uncappedNormalTaxNet,cappedTaxNet,isNew,uncappedIncome,rules).amount;
    noReliefPossible = dividendIncome === 0 && !cgInputs.ltcg197PropUnindexed && threshold !== undefined && (threshold >= t[2] ? uncappedIncome : totalIncome) - threshold >= rebateResult.taxAfterRebate + raw;
    if (!noReliefPossible) throw new RangeError('Mixed-income surcharge near a threshold, dividends or indexed property require manual verification.');
  }
  const evaluateAtThreshold = (thresholdIncome) => {
    const tNormal = pureSection194 ? thresholdIncome * rules.specialIncomeRate : pureSpecial ? 0 : computeProgressiveTax(thresholdIncome, slabs).tax;
    const thresholdCg = Object.fromEntries(cgKeys.map(k => [k, pureSpecial && cgInputs[k] > 0 ? thresholdIncome : 0]));
    const tCg = pureSpecial ? computeCapitalGainsTax({
      isResident, basicExemptionLimit, normalTaxableIncome: 0, ...thresholdCg
    }, rules).totalSpecialCgTax : 0;
    const ordinary = pureOrdinary || pureSection194 ? tNormal : 0;
    const capped = pureOrdinary || pureSection194 ? 0 : tNormal + tCg;
    const rate = thresholdIncome > t[3] && !isNew ? r[3] :
      thresholdIncome > t[2] ? r[2] :
      thresholdIncome > t[1] ? r[1] :
      thresholdIncome > t[0] ? r[0] : 0;
    return ordinary + capped + ordinary * rate + capped * Math.min(rate, surchargeRules.cappedMax);
  };

  // 5. Surcharge & Marginal Relief
  const surchargeResult = computeSurchargeWithMarginalRelief({
    totalIncome,
    normalTaxNet: uncappedNormalTaxNet,
    cappedTaxNet,
    isNewRegime: isNew,
    uncappedIncome: Math.max(0, totalIncome - specialCgTotal - dividendIncome),
    computeTaxAtThresholdFn: noReliefPossible ? undefined : evaluateAtThreshold
  }, rules);

  // 6. Health & Education Cess @ 4% + Section 516 Rounding
  const taxBeforeCess = rebateResult.taxAfterRebate + surchargeResult.netSurcharge;
  const cess = taxBeforeCess * rules.cess;
  const exactTotalTax = taxBeforeCess + cess;
  const finalTax = roundSec516(exactTotalTax, rules);

  return {
    regime,
    slabs,
    basicExemptionLimit,
    grossNormalIncome,
    specialCgTotal,
    grossTotalIncome: grossNormalIncome + specialCgBeforeRounding + originalSpecial30,
    specialTax30, specialIncome30,
    headBreakdown,
    allowedCh8,
    totalIncome,
    taxableNormalIncome,
    normalTax,
    slabBreakdown,
    cgResult,
    rebateResult,
    surchargeResult,
    taxBeforeCess,
    cess,
    finalTax
  };
}

// Iterative exact breakeven solver: finds additional Old Regime deduction needed for Old Tax <= New Tax
function solveExactBreakevenDeduction(baseOldParams, targetNewTax, maxAdditionalDeduction) {
  if (maxAdditionalDeduction <= 0) return 0;

  let low = 0;
  let high = maxAdditionalDeduction;
  const testAtMax = computeSingleRegime({
    ...baseOldParams,
    ch8DeductionRaw: baseOldParams.ch8DeductionRaw + high
  });

  if (testAtMax.finalTax > targetNewTax) {
    return null; // Even 100% deduction of remaining normal income cannot match New Regime
  }

  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    const res = computeSingleRegime({
      ...baseOldParams,
      ch8DeductionRaw: baseOldParams.ch8DeductionRaw + mid
    });
    if (res.finalTax <= targetNewTax) {
      high = mid;
    } else {
      low = mid;
    }
  }
  return Math.ceil(high);
}

export function runTaxComparison(input) {
  if (!input || typeof input !== 'object') throw new TypeError('Missing taxpayer inputs.');
  const rules = getTaxRules(input.taxYear);
  if(input.auditRequired===true || input.transferPricing===true || input.treatyRelief===true) throw new RangeError('Audit, transfer pricing and DTAA cases are outside Version 1.0 scope.');
  let transactionDetails = null, businessDetails = null;
  if(input.capitalGains?.enabled && input.capitalGains.transactions !== undefined) {
    if(input.residentialStatus==='non-resident') throw new RangeError('Direct transaction mode is limited to domestic resident cases.');
    transactionDetails=computeDirectCapitalGains(input.capitalGains.transactions,rules);
    input={...input,capitalGains:{enabled:true,...transactionDetails.buckets}};
  }
  if(input.pgbp?.enabled && input.pgbp.details !== undefined) {
    if(input.pgbp.mode && input.pgbp.mode!=='normal') throw new RangeError('Regular business details cannot be combined with presumptive taxation.');
    businessDetails=computeRegularBusiness(input.pgbp.details,rules);
    input={...input,pgbp:{enabled:true,mode:'normal',netProfit:businessDetails.old,netProfitNew:businessDetails.new}};
  }
  if (input.unsupportedScenario === true) throw new RangeError('This income/deduction scenario is outside verified calculator coverage.');
  if (!['resident','non-resident','rnor'].includes(input.residentialStatus ?? 'resident')) throw new RangeError('Unknown residential status.');
  const isResident = input.residentialStatus !== 'non-resident';
  const age = input.dob ? getStatutoryAge(input.dob,rules.end) : input.age;
  if (!Number.isInteger(age) || age < 0 || age > 125) throw new RangeError('Enter a valid date of birth or age.');
  if (input.dob) {
    const dob = new Date(input.dob + 'T00:00:00Z');
    if (!Number.isFinite(dob.getTime()) || dob.toISOString().slice(0,10) !== input.dob || dob > new Date()) throw new RangeError('Invalid date of birth.');
  }
  // Reject malformed API inputs rather than silently coercing booleans, arrays or objects into money.
  const flags = new Set(['enabled','eligible','claimLower','specialIncomeVerified','agniveerVerified','spouseSenior','parentsSenior','selfUninsuredVerified','parentsUninsuredVerified','sec146Verified','multipleVerified','otherDetailsVerified']);
  const enums = {employerType:['govt','private'],type:['self','letout','multiple','detailed'],mode:['normal','44ad','44ada','44ae']};
  for (const key of ['salary','houseProperty','pgbp','capitalGains','otherSources','deductions']) {
    const group = input[key] ?? {};
    if (typeof group !== 'object' || Array.isArray(group)) throw new TypeError(key + ': expected an input object.');
    if ('enabled' in group && typeof group.enabled !== 'boolean') throw new TypeError(key + ': enabled must be boolean.');
    if (key !== 'deductions' && !group.enabled) continue;
    for (const [field,value] of Object.entries(group)) {
      if (flags.has(field)) {
        if (typeof value !== 'boolean') throw new TypeError(field + ': expected boolean.');
        continue;
      }
      if (Object.hasOwn(enums,field)) {
        if (!enums[field].includes(value)) throw new RangeError(field + ': invalid selection.');
        continue;
      }
      if (key === 'houseProperty' && field === 'properties' && group.type === 'detailed') {
        if (!Array.isArray(value)) throw new TypeError('properties: expected an array.');
        continue;
      }
      if (key === 'salary' && field === 'hraPeriods') {
        if (!Array.isArray(value)) throw new TypeError('hraPeriods: expected an array.');
        continue;
      }
      if (key === 'capitalGains' && field === 'ltcg197PropIndexed' && value === null) continue;
      if (value === undefined) continue;
      if (typeof value !== 'number') throw new TypeError(field + ': expected numeric input.');
      const signed = (key === 'pgbp' && ['netProfit','netProfitNew'].includes(field)) || (key === 'capitalGains' && ['otherStcg','stcg196','ltcg198','ltcg197Other'].includes(field));
      if (!Number.isFinite(value) || (!signed && value < 0) || Math.abs(value) > Number.MAX_SAFE_INTEGER) {
        throw new RangeError(field + ': negative, non-finite or oversized amounts are unsupported. Loss cases require separate verification.');
      }
    }
  }

  // Head 1: Salaries (Sec 19 deductions)
  const sal = input.salary || {};
  const grossSalary = sal.enabled ? Math.max(0, sal.gross || 0) : 0;
  // User supplies the legally eligible old-regime-only exemption, not gross HRA.
  const hraExemption = sal.enabled ? computeHraExemption(sal.hraPeriods || [], rules) : 0;
  const otherExemptionOld = sal.enabled ? (sal.oldRegimeExemption || 0) : 0;
  if (hraExemption + otherExemptionOld > grossSalary) throw new RangeError('Combined salary exemptions exceed gross salary.');
  const exemptionOld = hraExemption + otherExemptionOld;
  const stdDedOld = sal.enabled ? Math.min(rules.old.standardDeduction, grossSalary - exemptionOld) : 0;
  const stdDedNew = sal.enabled ? Math.min(rules.new.standardDeduction, grossSalary) : 0;
  // Entertainment allowance deduction is not included in Section 19 for TY 2026-27.
  const entAllowanceOld = 0;
  const profTaxOld = sal.enabled ? Math.min(rules.salary.professionalTaxMax, Math.max(0, sal.professionalTax || 0)) : 0;

  const netSalaryOld = Math.max(0, grossSalary - exemptionOld - stdDedOld - profTaxOld);
  const netSalaryNew = Math.max(0, grossSalary - stdDedNew);

  // Head 2: House Property (Sec 22, 109, 110)
  // Resolve actual old-regime set-off after all heads are known below.
  let hpResult;

  // Head 3: Business / Profession (PGBP)
  const pgbp = input.pgbp || {};
  const presumptive = pgbp.enabled && pgbp.mode && pgbp.mode !== 'normal';
  const netPgbp = pgbp.enabled ? (presumptive ? computePresumptiveProfit(pgbp,isResident,rules) : (pgbp.netProfit || 0)) : 0;
  const netPgbpNew = pgbp.enabled ? (presumptive ? netPgbp : (pgbp.netProfitNew ?? netPgbp)) : 0;
  if (presumptive && input.deductions?.sec146 > 0) throw new RangeError('Section 146 requires separate verification; unavailable with this presumptive computation.');

  // Head 4: Capital Gains (Sec 196, 197, 198 + Normal STCG)
  const cg = input.capitalGains || {};
  const cgInputs = cg.enabled ? {
    stcg196: cg.stcg196 || 0,
    ltcg198: cg.ltcg198 || 0,
    ltcg197Other: cg.ltcg197Other || 0,
    ltcg197PropUnindexed: cg.ltcg197PropUnindexed || 0,
    ltcg197PropIndexed: cg.ltcg197PropIndexed ?? null
  } : { stcg196: 0, ltcg198: 0, ltcg197Other: 0, ltcg197PropUnindexed: 0, ltcg197PropIndexed: 0 };
  const capitalLosses = netCapitalLosses({...cgInputs,otherStcg:cg.enabled ? (cg.otherStcg || 0) : 0});
  const otherStcg = capitalLosses.buckets.otherStcg;
  for (const key of ['stcg196','ltcg198','ltcg197Other','ltcg197PropUnindexed']) cgInputs[key] = capitalLosses.buckets[key];

  // Head 5: Other Sources (Savings, Deposits, Dividend, Other)
  const os = input.otherSources || {};
  const savingsInterest = os.enabled ? Math.max(0, os.savingsInterest || 0) : 0;
  const fdInterest = os.enabled ? Math.max(0, os.fdInterest || 0) : 0;
  const dividendIncome = os.enabled ? Math.max(0, os.dividend || 0) : 0;
  const otherDetails = os.enabled ? computeOtherSourceDetails(os,rules) : {taxableMoneyGifts:0,taxablePropertyGifts:0,taxableCompInterest:0};
  const otherOs = os.enabled ? Math.max(0, os.other || 0) + otherDetails.taxableMoneyGifts + otherDetails.taxablePropertyGifts + otherDetails.taxableCompInterest : 0;
  const familyPension = os.enabled ? Math.max(0, os.familyPension || 0) : 0;
  const familyPensionDedOld = Math.min(familyPension / 3, rules.familyPension.old);
  const familyPensionDedNew = Math.min(familyPension / 3, rules.familyPension.new);
  const normalOsIncome = savingsInterest + fdInterest + otherOs;
  const specialIncome30 = os.enabled ? (os.lotteryWinnings||0)+(os.onlineGamingNetWinnings||0)+(os.vdaTaxableGain||0) : 0;
  if (specialIncome30>0 && (os.specialIncomeVerified!==true || netPgbp<0 || netPgbpNew<0 || capitalLosses.shortLoss>0 || capitalLosses.longLoss>0 || input.houseProperty?.enabled || input.broughtForward)) throw new RangeError('Section 194 special income requires verified taxable amounts and no concurrent loss/property adjustments in this version.');
  if (!isResident && dividendIncome > 0) throw new RangeError('Non-resident dividend rates and treaty relief are not supported.');
  if (sal.enabled && ((sal.npsEligibleSalary || 0) > grossSalary || (sal.employerNps || 0) > grossSalary || (sal.oldRegimeExemption || 0) > grossSalary)) throw new RangeError('Salary exemption, employer NPS and eligible salary must not exceed gross salary.');
  const totalOtherOld = netSalaryOld + Math.max(0,netPgbp) + normalOsIncome + familyPension - familyPensionDedOld + dividendIncome + otherStcg +
    ['stcg196','ltcg198','ltcg197Other','ltcg197PropUnindexed'].reduce((sum,k)=>sum+cgInputs[k],0);
  hpResult = computeHouseProperty(input.houseProperty, totalOtherOld,rules);

  // Chapter VIII Deductions (Sec 122–154)
  const deductions = computeDeductions({
    isResident,
    age,
    salaryInputs: sal.enabled ? sal : {},
    osInputs: os.enabled ? os : {},
    ch8Inputs: input.deductions || {},
    pgbpEnabled: Boolean(pgbp.enabled)
  }, rules);

  const oldParams = {
    rules,
    regime: 'old',
    isResident,
    age,
    netSalary: netSalaryOld,
    hpIncome: hpResult.oldHpIncome,
    pgbpIncome: netPgbp,
    normalOsIncome: normalOsIncome + familyPension - familyPensionDedOld,
    dividendIncome,
    otherStcg,
    cgInputs,
    specialIncome30,
    ch8DeductionRaw: deductions.totalOldRaw
  };

  const newParams = {
    rules,
    regime: 'new',
    isResident,
    age,
    netSalary: netSalaryNew,
    hpIncome: hpResult.newHpIncome,
    pgbpIncome: netPgbpNew,
    normalOsIncome: normalOsIncome + familyPension - familyPensionDedNew,
    dividendIncome,
    otherStcg,
    cgInputs,
    specialIncome30,
    ch8DeductionRaw: deductions.totalNewRaw
  };

  // Apply ordinary business losses only to eligible non-salary income.
  function applyBusinessLoss(params) {
    const result = netOrdinaryBusinessLoss({profit:params.pgbpIncome,hpIncome:params.hpIncome,normalOsIncome:params.normalOsIncome,dividendIncome:params.dividendIncome,otherStcg:params.otherStcg,cgInputs:params.cgInputs});
    const b = result.buckets;
    const adjusted = {...params,pgbpIncome:result.profit,hpIncome:b.hpIncome,normalOsIncome:b.normalOsIncome,dividendIncome:b.dividendIncome,otherStcg:b.otherStcg,cgInputs:{...params.cgInputs}};
    for (const k of ['stcg196','ltcg198','ltcg197Other','ltcg197PropUnindexed']) adjusted.cgInputs[k] = b[k];
    return {params:adjusted,carryForward:result.carryForward,setOff:result.setOff};
  }
  if (input.houseProperty?.enabled && netPgbp < 0 && (hpResult.oldHpLossSetOff > 0 || hpResult.oldHpLossCarryForward > 0)) throw new RangeError('Concurrent house property and business losses require separate verification.');
  const businessOld = applyBusinessLoss(oldParams);
  const businessNew = applyBusinessLoss(newParams);
  const bfOld = applyBroughtForwardLosses(businessOld.params,input.broughtForward?.old);
  const bfNew = applyBroughtForwardLosses(businessNew.params,input.broughtForward?.new);
  // A deposit-interest deduction must correspond to interest included in GTI.
  // Do not silently claim it after a loss has absorbed the eligible interest.
  const eligibleDepositInterest = age >= 60 && isResident ? savingsInterest + fdInterest : savingsInterest;
  if (eligibleDepositInterest > 0 && (businessOld.params.normalOsIncome < oldParams.normalOsIncome || hpResult.oldHpLossSetOff > 0)) {
    throw new RangeError('Deposit-interest deduction with inter-head loss set-off requires verified allocation.');
  }
  const oldResult = computeSingleRegime(bfOld.params);
  const newResult = computeSingleRegime(bfNew.params);

  const taxDiff = oldResult.finalTax - newResult.finalTax;
  const recommendedRegime = taxDiff < 0 ? 'old' : (taxDiff > 0 ? 'new' : 'tie');
  const netSavings = Math.abs(taxDiff);

  // Solve exact additional Old Regime deduction needed if New Regime currently wins
  let additionalDeductionNeeded = 0;
  let breakevenPossible = true;
  // A hypothetical deduction changes allocation in complex cases. Omit the
  // breakeven rather than assert a legally or mathematically unverified figure.
  if (oldResult.finalTax > newResult.finalTax && (cg.enabled || dividendIncome > 0 || hpResult.oldHpIncome < 0 || netPgbp < 0 || netPgbpNew < 0 || input.broughtForward || specialIncome30>0)) {
    breakevenPossible = null;
    additionalDeductionNeeded = null;
  } else if (oldResult.finalTax > newResult.finalTax) {
    const remainingNormalHeadroom = Math.max(0, oldResult.grossNormalIncome - oldResult.allowedCh8);
    const solved = solveExactBreakevenDeduction(oldParams, newResult.finalTax, remainingNormalHeadroom);
    if (solved === null) {
      breakevenPossible = false;
      additionalDeductionNeeded = null;
    } else {
      additionalDeductionNeeded = solved;
    }
  }

  return {
    meta: { isResident, age, taxYear: rules.id },
    broughtForward:{old:{remaining:bfOld.remaining,used:bfOld.used},new:{remaining:bfNew.remaining,used:bfNew.used}},
    capitalLosses,
    transactionDetails, businessDetails,
    businessLosses: {oldCarryForward:businessOld.carryForward,newCarryForward:businessNew.carryForward,oldSetOff:businessOld.setOff,newSetOff:businessNew.setOff},
    businessBreakdown: { old: netPgbp, new: netPgbpNew },
    salaryBreakdown: { grossSalary, exemptionOld, hraExemption, otherExemptionOld, stdDedOld, stdDedNew, entAllowanceOld, profTaxOld, netSalaryOld, netSalaryNew },
    otherSourcesBreakdown: { ...otherDetails, familyPension, familyPensionDedOld, familyPensionDedNew },
    hpResult,
    deductions,
    old: oldResult,
    new: newResult,
    comparison: {
      recommendedRegime,
      regimeEligibilityVerified: false,
      netSavings,
      additionalDeductionNeeded,
      breakevenPossible
    }
  };
}

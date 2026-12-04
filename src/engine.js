// Master Computation Engine (Income-tax Act, 2025 — Tax Year 2026–27)
// Integrates rounding, slabs, house property loss set-off, Chapter VIII deductions,
// special-rate capital gains, Sec 156 rebate, surcharge marginal relief, and exact breakeven.

import { roundSec516 } from './rounding.js';
import { getStatutoryAge, getOldRegimeSlabs, getNewRegimeSlabs, computeProgressiveTax } from './tax-slabs.js';
import { computeHouseProperty } from './loss-setoff.js';
import { computeDeductions } from './deductions.js';
import { computeCapitalGainsTax } from './capital-gains.js';
import { computeRebateSec156, computeSurchargeWithMarginalRelief } from './rebate-surcharge.js';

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
  ch8DeductionRaw
}) {
  const isNew = regime === 'new';
  const slabs = isNew ? getNewRegimeSlabs() : getOldRegimeSlabs(age, isResident);
  const basicExemptionLimit = slabs[0].limit;

  // Gross Total Income split into Normal Income (including Dividend & non-STT STCG) vs Special-Rate CG
  const grossNormalIncome = Math.max(0, netSalary + hpIncome + pgbpIncome + normalOsIncome + dividendIncome + otherStcg);
  const specialCgTotal = Math.max(0, cgInputs.stcg196)
    + Math.max(0, cgInputs.ltcg198)
    + Math.max(0, cgInputs.ltcg197Other)
    + Math.max(0, cgInputs.ltcg197PropUnindexed);

  // Chapter VIII deductions apply ONLY against normal income (cannot reduce Sec 196/197/198 CG)
  const allowedCh8 = Math.min(grossNormalIncome, Math.max(0, ch8DeductionRaw));
  const unroundedTotalIncome = Math.max(0, (grossNormalIncome - allowedCh8) + specialCgTotal);
  const totalIncome = roundSec516(unroundedTotalIncome);

  // Re-anchor normal taxable income to rounded Total Income (keeping special CG intact)
  const taxableNormalIncome = Math.max(0, totalIncome - specialCgTotal);

  // 1. Progressive slab tax on normal income
  const { tax: normalTax, breakdown: slabBreakdown } = computeProgressiveTax(taxableNormalIncome, slabs);

  // 2. Special-rate Capital Gains tax (Sec 196, 197, 198)
  const cgResult = computeCapitalGainsTax({
    isResident,
    basicExemptionLimit,
    normalTaxableIncome: taxableNormalIncome,
    ...cgInputs
  });

  // 3. Section 156 Tax Rebate & Marginal Relief
  const rebateResult = computeRebateSec156({
    isResident,
    regime,
    totalIncome,
    normalTax,
    specialCgTax: cgResult.totalSpecialCgTax,
    tax198: cgResult.tax198
  });

  // 4. Split post-rebate tax into uncapped normal tax vs 15%-capped tax (Dividend + Sec 196/197/198 CG)
  const netNormalAndDivTax = Math.max(0, rebateResult.taxAfterRebate - cgResult.totalSpecialCgTax);
  let dividendTaxShare = 0;
  if (taxableNormalIncome > 0 && dividendIncome > 0 && netNormalAndDivTax > 0) {
    const taxableDividend = Math.min(taxableNormalIncome, dividendIncome);
    dividendTaxShare = netNormalAndDivTax * (taxableDividend / taxableNormalIncome);
  }
  const uncappedNormalTaxNet = Math.max(0, netNormalAndDivTax - dividendTaxShare);
  const cappedTaxNet = dividendTaxShare + cgResult.totalSpecialCgTax;

  // Helper to evaluate exact tax + surcharge at a surcharge threshold (₹50L / ₹1Cr / ₹2Cr / ₹5Cr)
  const evaluateAtThreshold = (thresholdIncome) => {
    const excessAboveThreshold = Math.max(0, totalIncome - thresholdIncome);
    const ratio = totalIncome > 0 ? thresholdIncome / totalIncome : 0;
    const adjNormalTaxable = Math.max(0, taxableNormalIncome - excessAboveThreshold);
    const { tax: tNormal } = computeProgressiveTax(adjNormalTaxable, slabs);
    const tCg = computeCapitalGainsTax({
      isResident,
      basicExemptionLimit,
      normalTaxableIncome: adjNormalTaxable,
      ...cgInputs
    });
    const tBase = tNormal + tCg.totalSpecialCgTax;
    const tCapped = cappedTaxNet * ratio;
    const tUncapped = Math.max(0, tBase - tCapped);

    let rate = 0;
    if (thresholdIncome > 50000000) rate = isNew ? 0.25 : 0.37;
    else if (thresholdIncome > 20000000) rate = 0.25;
    else if (thresholdIncome > 10000000) rate = 0.15;
    else if (thresholdIncome > 5000000) rate = 0.10;

    const sur = (tUncapped * rate) + (tCapped * Math.min(rate, 0.15));
    return tBase + sur;
  };

  // 5. Surcharge & Marginal Relief
  const surchargeResult = computeSurchargeWithMarginalRelief({
    totalIncome,
    normalTaxNet: uncappedNormalTaxNet,
    cappedTaxNet,
    isNewRegime: isNew,
    computeTaxAtThresholdFn: evaluateAtThreshold
  });

  // 6. Health & Education Cess @ 4% + Section 516 Rounding
  const taxBeforeCess = rebateResult.taxAfterRebate + surchargeResult.netSurcharge;
  const cess = taxBeforeCess * 0.04;
  const exactTotalTax = taxBeforeCess + cess;
  const finalTax = roundSec516(exactTotalTax);

  return {
    regime,
    slabs,
    basicExemptionLimit,
    grossNormalIncome,
    specialCgTotal,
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
  const isResident = (input.residentialStatus || 'resident') === 'resident';
  const age = input.dob ? getStatutoryAge(input.dob) : (input.age || 30);

  // Head 1: Salaries (Sec 19 deductions)
  const sal = input.salary || {};
  const grossSalary = sal.enabled ? Math.max(0, sal.gross || 0) : 0;
  // User supplies the legally eligible old-regime-only exemption, not gross HRA.
  const exemptionOld = sal.enabled ? Math.min(grossSalary, Math.max(0, sal.oldRegimeExemption || 0)) : 0;
  const stdDedOld = sal.enabled ? Math.min(50000, grossSalary - exemptionOld) : 0;
  const stdDedNew = sal.enabled ? Math.min(75000, grossSalary) : 0;
  // Entertainment allowance deduction is not included in Section 19 for TY 2026-27.
  const entAllowanceOld = 0;
  const profTaxOld = sal.enabled ? Math.min(2500, Math.max(0, sal.professionalTax || 0)) : 0;

  const netSalaryOld = Math.max(0, grossSalary - exemptionOld - stdDedOld - profTaxOld);
  const netSalaryNew = Math.max(0, grossSalary - stdDedNew);

  // Head 2: House Property (Sec 22, 109, 110)
  const hpResult = computeHouseProperty(input.houseProperty);

  // Head 3: Business / Profession (PGBP)
  const pgbp = input.pgbp || {};
  const netPgbp = pgbp.enabled ? Math.max(0, pgbp.netProfit || 0) : 0;

  // Head 4: Capital Gains (Sec 196, 197, 198 + Normal STCG)
  const cg = input.capitalGains || {};
  const cgInputs = cg.enabled ? {
    stcg196: cg.stcg196 || 0,
    ltcg198: cg.ltcg198 || 0,
    ltcg197Other: cg.ltcg197Other || 0,
    ltcg197PropUnindexed: cg.ltcg197PropUnindexed || 0,
    ltcg197PropIndexed: cg.ltcg197PropIndexed ?? null
  } : { stcg196: 0, ltcg198: 0, ltcg197Other: 0, ltcg197PropUnindexed: 0, ltcg197PropIndexed: 0 };
  const otherStcg = cg.enabled ? Math.max(0, cg.otherStcg || 0) : 0;

  // Head 5: Other Sources (Savings, Deposits, Dividend, Other)
  const os = input.otherSources || {};
  const savingsInterest = os.enabled ? Math.max(0, os.savingsInterest || 0) : 0;
  const fdInterest = os.enabled ? Math.max(0, os.fdInterest || 0) : 0;
  const dividendIncome = os.enabled ? Math.max(0, os.dividend || 0) : 0;
  const otherOs = os.enabled ? Math.max(0, os.other || 0) : 0;
  const familyPension = os.enabled ? Math.max(0, os.familyPension || 0) : 0;
  const familyPensionDedOld = Math.min(familyPension / 3, 15000);
  const familyPensionDedNew = Math.min(familyPension / 3, 25000);
  const normalOsIncome = savingsInterest + fdInterest + otherOs;

  // Chapter VIII Deductions (Sec 122–154)
  const deductions = computeDeductions({
    isResident,
    age,
    salaryInputs: sal.enabled ? sal : {},
    osInputs: os.enabled ? os : {},
    ch8Inputs: input.deductions || {},
    pgbpEnabled: Boolean(pgbp.enabled)
  });

  const oldParams = {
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
    ch8DeductionRaw: deductions.totalOldRaw
  };

  const newParams = {
    regime: 'new',
    isResident,
    age,
    netSalary: netSalaryNew,
    hpIncome: hpResult.newHpIncome,
    pgbpIncome: netPgbp,
    normalOsIncome: normalOsIncome + familyPension - familyPensionDedNew,
    dividendIncome,
    otherStcg,
    cgInputs,
    ch8DeductionRaw: deductions.totalNewRaw
  };

  const oldResult = computeSingleRegime(oldParams);
  const newResult = computeSingleRegime(newParams);

  const taxDiff = oldResult.finalTax - newResult.finalTax;
  const recommendedRegime = taxDiff < 0 ? 'old' : (taxDiff > 0 ? 'new' : 'tie');
  const netSavings = Math.abs(taxDiff);

  // Solve exact additional Old Regime deduction needed if New Regime currently wins
  let additionalDeductionNeeded = 0;
  let breakevenPossible = true;
  if (oldResult.finalTax > newResult.finalTax) {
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
    meta: { isResident, age, taxYear: '2026-27', assessmentYear: '2027-28' },
    salaryBreakdown: { grossSalary, exemptionOld, stdDedOld, stdDedNew, entAllowanceOld, profTaxOld, netSalaryOld, netSalaryNew },
    otherSourcesBreakdown: { familyPension, familyPensionDedOld, familyPensionDedNew },
    hpResult,
    deductions,
    old: oldResult,
    new: newResult,
    comparison: {
      recommendedRegime,
      netSavings,
      additionalDeductionNeeded,
      breakevenPossible
    }
  };
}

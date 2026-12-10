import { getTaxRules } from './rules/index.js';
// Section 156 Rebate & Marginal Relief + Bucket-by-Bucket Surcharge & Marginal Relief
// (Income-tax Act, 2025 — Tax Year 2026–27)

// Computes Section 156 Rebate (Residents only) excluding special-rate Capital Gains (Sec 196/197/198)
export function computeRebateSec156({
  isResident,
  regime, // 'old' | 'new'
  totalIncome,
  normalTax,
  specialCgTax,
  tax198
},taxRules=getTaxRules()) {
  if (!isResident) {
    return { rebate: 0, marginalRelief156: 0, taxAfterRebate: normalTax + specialCgTax };
  }

  if (regime === 'old') {
    if (totalIncome <= taxRules.old.rebateIncome) {
      // Sec 198(7): Rebate u/s 156 is not available against Sec 198 LTCG tax
      const eligibleTax = Math.max(0, normalTax + (specialCgTax - tax198));
      const rebate = Math.min(taxRules.old.rebateMax, eligibleTax);
      return {
        rebate,
        marginalRelief156: 0,
        taxAfterRebate: Math.max(0, normalTax + specialCgTax - rebate)
      };
    }
    return { rebate: 0, marginalRelief156: 0, taxAfterRebate: normalTax + specialCgTax };
  }

  // New Regime (Section 202): Rebate u/s 156 up to ₹60,000 on normal tax (excluding special CG tax)
  if (totalIncome <= taxRules.new.rebateIncome) {
    const rebate = Math.min(taxRules.new.rebateMax, normalTax);
    return {
      rebate,
      marginalRelief156: 0,
      taxAfterRebate: Math.max(0, normalTax - rebate) + specialCgTax
    };
  }

  // Section 156 Marginal Relief above ₹12,00,000 (on normal income tax portion)
  const excessIncome = totalIncome - taxRules.new.rebateIncome;
  const totalTax = normalTax + specialCgTax;
  const marginalRelief156 = Math.min(normalTax, Math.max(0, totalTax - excessIncome));
  if (marginalRelief156 > 0) {
    return {
      rebate: 0,
      marginalRelief156,
      taxAfterRebate: totalTax - marginalRelief156
    };
  }

  return { rebate: 0, marginalRelief156: 0, taxAfterRebate: normalTax + specialCgTax };
}

// Helper: computes raw surcharge before marginal relief for a given total income and tax split
export function rawSurchargeAmount(totalIncome, normalTaxNet, cappedTaxNet, isNewRegime, uncappedIncome = totalIncome,taxRules=getTaxRules()) {
  const {thresholds:t,rates:r,newMax,cappedMax}=taxRules.surcharge;
  if (totalIncome <= t[0]) return { rate: 0, amount: 0 };

  let topRate = r[0];
  if (uncappedIncome > t[3]) {
    topRate = isNewRegime ? newMax : r[3];
  } else if (uncappedIncome > t[2]) {
    topRate = r[2];
  } else if (totalIncome > t[1]) {
    topRate = r[1];
  }

  // Surcharge on dividend & special-rate CG (Sec 196/197/198) is capped at 15%
  const cappedRate = Math.min(topRate, cappedMax);
  const amount = (normalTaxNet * topRate) + (cappedTaxNet * cappedRate);
  return { rate: topRate, amount };
}

// Computes Surcharge and Marginal Relief at ₹50L, ₹1Cr, ₹2Cr, and ₹5Cr thresholds
export function computeSurchargeWithMarginalRelief({
  totalIncome,
  normalTaxNet,
  cappedTaxNet,
  isNewRegime,
  uncappedIncome = totalIncome,
  computeTaxAtThresholdFn
},taxRules=getTaxRules()) {
  const t=taxRules.surcharge.thresholds;
  const totalBaseTax = normalTaxNet + cappedTaxNet;
  if (totalIncome <= t[0] || totalBaseTax <= 0) {
    return { surchargeRate: 0, rawSurcharge: 0, marginalRelief: 0, netSurcharge: 0 };
  }

  const { rate, amount: rawSurcharge } = rawSurchargeAmount(
    totalIncome,
    normalTaxNet,
    cappedTaxNet,
    isNewRegime,
    uncappedIncome,
    taxRules
  );

  // Identify the applicable surcharge threshold just below totalIncome
  const thresholds = [t[0],t[1]];
  if (uncappedIncome > t[2]) thresholds.push(t[2]);
  if (!isNewRegime && uncappedIncome > t[3]) thresholds.push(t[3]);
  const threshold = thresholds.reverse().find(t => totalIncome > t);

  let marginalRelief = 0;
  if (threshold && typeof computeTaxAtThresholdFn === 'function') {
    const taxPlusSurchargeAtThreshold = computeTaxAtThresholdFn(threshold);
    const maxPayableWithRelief = taxPlusSurchargeAtThreshold + (totalIncome - threshold);
    const actualPayableBeforeRelief = totalBaseTax + rawSurcharge;
    if (actualPayableBeforeRelief > maxPayableWithRelief) {
      marginalRelief = Math.min(rawSurcharge, actualPayableBeforeRelief - maxPayableWithRelief);
    }
  }

  const netSurcharge = Math.max(0, rawSurcharge - marginalRelief);
  return {
    surchargeRate: rate,
    rawSurcharge,
    marginalRelief,
    netSurcharge
  };
}

import { TY2026 } from './rules/ty-2026-27.js';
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
}) {
  if (!isResident) {
    return { rebate: 0, marginalRelief156: 0, taxAfterRebate: normalTax + specialCgTax };
  }

  if (regime === 'old') {
    if (totalIncome <= TY2026.old.rebateIncome) {
      // Sec 198(7): Rebate u/s 156 is not available against Sec 198 LTCG tax
      const eligibleTax = Math.max(0, normalTax + (specialCgTax - tax198));
      const rebate = Math.min(TY2026.old.rebateMax, eligibleTax);
      return {
        rebate,
        marginalRelief156: 0,
        taxAfterRebate: Math.max(0, normalTax + specialCgTax - rebate)
      };
    }
    return { rebate: 0, marginalRelief156: 0, taxAfterRebate: normalTax + specialCgTax };
  }

  // New Regime (Section 202): Rebate u/s 156 up to ₹60,000 on normal tax (excluding special CG tax)
  if (totalIncome <= TY2026.new.rebateIncome) {
    const rebate = Math.min(TY2026.new.rebateMax, normalTax);
    return {
      rebate,
      marginalRelief156: 0,
      taxAfterRebate: Math.max(0, normalTax - rebate) + specialCgTax
    };
  }

  // Section 156 Marginal Relief above ₹12,00,000 (on normal income tax portion)
  const excessIncome = totalIncome - TY2026.new.rebateIncome;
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
export function rawSurchargeAmount(totalIncome, normalTaxNet, cappedTaxNet, isNewRegime, uncappedIncome = totalIncome) {
  if (totalIncome <= 5000000) return { rate: 0, amount: 0 };

  let topRate = 0.10;
  if (uncappedIncome > 50000000) {
    topRate = isNewRegime ? 0.25 : 0.37;
  } else if (uncappedIncome > 20000000) {
    topRate = 0.25;
  } else if (totalIncome > 10000000) {
    topRate = 0.15;
  }

  // Surcharge on dividend & special-rate CG (Sec 196/197/198) is capped at 15%
  const cappedRate = Math.min(topRate, 0.15);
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
}) {
  const totalBaseTax = normalTaxNet + cappedTaxNet;
  if (totalIncome <= 5000000 || totalBaseTax <= 0) {
    return { surchargeRate: 0, rawSurcharge: 0, marginalRelief: 0, netSurcharge: 0 };
  }

  const { rate, amount: rawSurcharge } = rawSurchargeAmount(
    totalIncome,
    normalTaxNet,
    cappedTaxNet,
    isNewRegime,
    uncappedIncome
  );

  // Identify the applicable surcharge threshold just below totalIncome
  const thresholds = [5000000,10000000];
  if (uncappedIncome > 20000000) thresholds.push(20000000);
  if (!isNewRegime && uncappedIncome > 50000000) thresholds.push(50000000);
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

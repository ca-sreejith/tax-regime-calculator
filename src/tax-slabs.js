import { getTaxRules } from './rules/index.js';
export function getStatutoryAge(dobString, taxYearEndStr = getTaxRules().end) {
  if (!dobString) return 30;
  const [y, m, d] = dobString.split('-').map(Number);
  const tyEnd = new Date(taxYearEndStr + 'T00:00:00');
  let age = tyEnd.getFullYear() - y;

  if (m === 4 && d === 1) {
    return Math.max(0, age);
  }
  const monthDiff = (tyEnd.getMonth() + 1) - m;
  if (monthDiff < 0 || (monthDiff === 0 && tyEnd.getDate() < d)) {
    age--;
  }
  return Math.max(0, age);
}

export function getOldRegimeSlabs(age,isResident,taxRules=getTaxRules()) {
  const rows = isResident && age >= 80 ? taxRules.old.superSeniorSlabs : isResident && age >= 60 ? taxRules.old.seniorSlabs : taxRules.old.slabs;
  return rows.map(([limit,rate])=>({limit,rate}));
}
export function getNewRegimeSlabs(taxRules=getTaxRules()) {
  return taxRules.new.slabs.map(([limit,rate])=>({limit,rate}));
}

export function computeProgressiveTax(taxableNormalIncome, slabs) {
  let tax = 0;
  let prev = 0;
  const breakdown = [];

  for (const slab of slabs) {
    if (taxableNormalIncome > prev) {
      const slice = Math.min(taxableNormalIncome, slab.limit) - prev;
      const slabTax = slice * slab.rate;
      tax += slabTax;
      breakdown.push({
        from: prev,
        to: slab.limit,
        rate: slab.rate,
        tax: slabTax
      });
      prev = slab.limit;
    }
  }
  return { tax, breakdown };
}

import { getTaxRules } from './rules/index.js';
// Income-tax Act 2025, s.58: individual taxpayers; eligibility must be attested.
export function computePresumptiveProfit(p, isResident,taxRules=getTaxRules()) {
  const rules=taxRules.presumptive;
  const amount = (name) => {
    const v = p[name];
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > Number.MAX_SAFE_INTEGER) throw new RangeError('Enter valid ' + name);
    return v;
  };
  if (p.eligible !== true) throw new RangeError('Confirm all Section 58 eligibility conditions before computing.');
  const actual = amount('actualProfit');
  let minimum;
  if (p.mode === '44ad') {
    if (!isResident) throw new RangeError('Section 58 business scheme requires a resident eligible assessee.');
    const total = amount('turnover'), digital = amount('qualifyingDigital'), cash = amount('cashReceipts');
    if (digital + cash > total) throw new RangeError('Digital and cash receipts exceed total turnover.');
    if (total > rules.businessLimit && (total > rules.businessEnhancedLimit || cash > total * rules.cashFraction)) throw new RangeError('Section 58 business turnover/cash ceiling exceeded.');
    minimum = digital * rules.digitalRate + (total - digital) * rules.otherRate;
  } else if (p.mode === '44ada') {
    if (!isResident) throw new RangeError('Section 58 professional scheme requires a resident specified assessee.');
    const total = amount('turnover'), cash = amount('cashReceipts');
    if (cash > total || (total > rules.professionalLimit && (total > rules.professionalEnhancedLimit || cash > total * rules.cashFraction))) throw new RangeError('Section 58 professional receipts/cash ceiling exceeded.');
    minimum = total * rules.professionalRate;
  } else if (p.mode === '44ae') {
    const vehicles = amount('maxVehicles'), light = amount('lightVehicleMonths'), heavy = amount('heavyVehicleTonMonths');
    if (!Number.isInteger(vehicles) || vehicles > rules.maxVehicles || !Number.isInteger(light) || light > vehicles * 12 || (vehicles === 0 && heavy > 0)) throw new RangeError('Invalid goods carriage ownership or month totals.');
    minimum = light * rules.lightMonthly + heavy * rules.heavyTonneMonthly;
  } else throw new RangeError('Unsupported presumptive scheme.');
  if (actual < minimum && p.claimLower === true) throw new RangeError('Lower actual profit requires a separate regular-books/audit computation.');
  return Math.max(actual, minimum);
}

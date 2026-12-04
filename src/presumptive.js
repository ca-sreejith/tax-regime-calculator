// Income-tax Act 2025, s.58: individual taxpayers; eligibility must be attested.
export function computePresumptiveProfit(p, isResident) {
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
    if (total > 20000000 && (total > 30000000 || cash > total * 0.05)) throw new RangeError('Section 58 business turnover/cash ceiling exceeded.');
    minimum = digital * 0.06 + (total - digital) * 0.08;
  } else if (p.mode === '44ada') {
    if (!isResident) throw new RangeError('Section 58 professional scheme requires a resident specified assessee.');
    const total = amount('turnover'), cash = amount('cashReceipts');
    if (cash > total || (total > 5000000 && (total > 7500000 || cash > total * 0.05))) throw new RangeError('Section 58 professional receipts/cash ceiling exceeded.');
    minimum = total * 0.50;
  } else if (p.mode === '44ae') {
    const vehicles = amount('maxVehicles'), light = amount('lightVehicleMonths'), heavy = amount('heavyVehicleTonMonths');
    if (!Number.isInteger(vehicles) || vehicles > 10 || !Number.isInteger(light) || light > vehicles * 12 || (vehicles === 0 && heavy > 0)) throw new RangeError('Invalid goods carriage ownership or month totals.');
    minimum = light * 7500 + heavy * 1000;
  } else throw new RangeError('Unsupported presumptive scheme.');
  if (actual < minimum && p.claimLower === true) throw new RangeError('Lower actual profit requires a separate regular-books/audit computation.');
  return Math.max(actual, minimum);
}

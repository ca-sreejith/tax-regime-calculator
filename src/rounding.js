import { getTaxRules } from './rules/index.js';
export function roundSec516(amount,taxRules=getTaxRules()) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) throw new RangeError('Invalid rounding input.');
  if (amount === 0) return 0;
  const sign = amount < 0 ? -1 : 1;
  const wholeRupees = Math.trunc(Math.abs(amount));
  const unit=taxRules.roundingUnit;
  const remainder = wholeRupees % unit;
  const rounded = remainder >= unit/2
    ? wholeRupees + (unit - remainder)
    : wholeRupees - remainder;
  return sign * rounded;
}

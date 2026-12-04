export function roundSec516(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) throw new RangeError('Invalid rounding input.');
  if (amount === 0) return 0;
  const sign = amount < 0 ? -1 : 1;
  const wholeRupees = Math.trunc(Math.abs(amount));
  const remainder = wholeRupees % 10;
  const rounded = remainder >= 5
    ? wholeRupees + (10 - remainder)
    : wholeRupees - remainder;
  return sign * rounded;
}

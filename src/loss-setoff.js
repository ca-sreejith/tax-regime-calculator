import { TY2026 } from './rules/ty-2026-27.js';
// Sections 22, 109 & 110 of the Income-tax Act, 2025:
// House Property computation, inter-head loss set-off (₹2L cap), and 8-year carry forward.
export function computeHouseProperty(hpInput, availableOldIncome = 0) {
  if (!hpInput || !hpInput.enabled) {
    return {
      oldHpIncome: 0,
      newHpIncome: 0,
      oldHpLossSetOff: 0,
      oldHpLossCarryForward: 0,
      newHpLossCarryForward: 0
    };
  }

  const { type, netAnnualRent = 0, interest = 0, selfOccupiedCap = TY2026.house.selfLimits[1] } = hpInput;

  if (type === 'self') {
    if (!TY2026.house.selfLimits.includes(selfOccupiedCap)) throw new RangeError('Invalid self-occupied interest ceiling.');
    const allowedInterest = Math.min(selfOccupiedCap, Math.max(0, interest));
    const absorbed = Math.min(allowedInterest, Math.max(0,availableOldIncome));
    return {
      oldHpIncome: -absorbed,
      newHpIncome: 0,
      oldHpLossSetOff: absorbed,
      oldHpLossCarryForward: allowedInterest - absorbed,
      newHpLossCarryForward: 0
    };
  }

  if (type !== 'letout') throw new RangeError('Invalid property occupancy type.');
  const nav = Math.max(0, netAnnualRent);
  const netHp = (nav * (1-TY2026.house.standardDeduction)) - Math.max(0, interest);

  if (netHp >= 0) {
    return {
      oldHpIncome: netHp,
      newHpIncome: netHp,
      oldHpLossSetOff: 0,
      oldHpLossCarryForward: 0,
      newHpLossCarryForward: 0
    };
  }

  const totalLoss = Math.abs(netHp);
  const oldSetOff = Math.min(TY2026.house.interHeadLimit, totalLoss, Math.max(0, availableOldIncome));
  const oldCarryForward = totalLoss - oldSetOff;

  return {
    oldHpIncome: -oldSetOff,
    newHpIncome: 0,
    oldHpLossSetOff: oldSetOff,
    oldHpLossCarryForward: oldCarryForward,
    newHpLossCarryForward: 0,
    newHpLossDisallowed: totalLoss
  };
}

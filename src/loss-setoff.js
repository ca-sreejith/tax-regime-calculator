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

  const { type, netAnnualRent = 0, interest = 0, selfOccupiedCap = 200000 } = hpInput;

  if (type === 'self') {
    if (![30000,200000].includes(selfOccupiedCap)) throw new RangeError('Invalid self-occupied interest ceiling.');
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

  const nav = Math.max(0, netAnnualRent);
  const netHp = (nav * 0.70) - Math.max(0, interest);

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
  const oldSetOff = Math.min(200000, totalLoss, Math.max(0, availableOldIncome));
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

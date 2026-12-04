// Sections 22, 109 & 110 of the Income-tax Act, 2025:
// House Property computation, inter-head loss set-off (₹2L cap), and 8-year carry forward.
export function computeHouseProperty(hpInput) {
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
    const allowedInterest = Math.min(selfOccupiedCap, Math.max(0, interest));
    return {
      oldHpIncome: -allowedInterest,
      newHpIncome: 0,
      oldHpLossSetOff: allowedInterest,
      oldHpLossCarryForward: 0,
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
  const oldSetOff = Math.min(200000, totalLoss);
  const oldCarryForward = totalLoss - oldSetOff;

  return {
    oldHpIncome: -oldSetOff,
    newHpIncome: 0,
    oldHpLossSetOff: oldSetOff,
    oldHpLossCarryForward: oldCarryForward,
    newHpLossCarryForward: totalLoss
  };
}

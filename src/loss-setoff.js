import { computePropertyDetails } from './transaction-computation.js';
import { getTaxRules } from './rules/index.js';
// Sections 22, 109 & 110 of the Income-tax Act, 2025:
// House Property computation, inter-head loss set-off (₹2L cap), and 8-year carry forward.
export function computeHouseProperty(hpInput, availableOldIncome = 0,taxRules=getTaxRules()) {
  if (!hpInput || !hpInput.enabled) {
    return {
      oldHpIncome: 0,
      newHpIncome: 0,
      oldHpLossSetOff: 0,
      oldHpLossCarryForward: 0,
      newHpLossCarryForward: 0
    };
  }

  const { type, netAnnualRent = 0, interest = 0, selfOccupiedCap = taxRules.house.selfLimits[1] } = hpInput;

  if (type === 'detailed') {
    const details=computePropertyDetails(hpInput.properties,taxRules);
    const oldLoss=Math.max(0,-details.oldNet);
    const absorbed=Math.min(oldLoss,taxRules.house.interHeadLimit,Math.max(0,availableOldIncome));
    return {details,oldHpIncome:details.oldNet>=0?details.oldNet:-absorbed,newHpIncome:Math.max(0,details.newNet),
      oldHpLossSetOff:absorbed,oldHpLossCarryForward:oldLoss-absorbed,newHpLossCarryForward:0,newHpLossDisallowed:Math.max(0,-details.newNet)};
  }
  if (type === 'multiple') {
    // Sections 21–22: up to two eligible nil-annual-value houses.
    // Inputs are aggregate, already verified amounts; deemed-let-out houses belong in NAV.
    const { selfOccupiedCount, selfEligibleInterest, multipleVerified } = hpInput;
    if (multipleVerified !== true) throw new RangeError('Confirm property classification, annual values and aggregate eligible self-occupied interest.');
    if (!Number.isInteger(selfOccupiedCount) || selfOccupiedCount < 0 || selfOccupiedCount > taxRules.property.maxSelfOccupied) throw new RangeError('Only up to two qualifying self-occupied houses may have nil annual value.');
    for (const amount of [netAnnualRent, interest, selfEligibleInterest]) if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0 || amount > Number.MAX_SAFE_INTEGER) throw new RangeError('Invalid aggregate house-property amount.');
    if (selfEligibleInterest > taxRules.house.selfLimits[1] || (selfOccupiedCount === 0 && selfEligibleInterest > 0)) throw new RangeError('Invalid aggregate eligible self-occupied interest.');
    const letOutNet = netAnnualRent * (1 - taxRules.house.standardDeduction) - interest;
    const oldNet = letOutNet - selfEligibleInterest;
    const oldLoss = Math.max(0,-oldNet);
    const absorbed = Math.min(oldLoss, taxRules.house.interHeadLimit, Math.max(0,availableOldIncome));
    return {
      oldHpIncome: oldNet >= 0 ? oldNet : -absorbed,
      newHpIncome: Math.max(0,letOutNet),
      oldHpLossSetOff: absorbed,
      oldHpLossCarryForward: oldLoss - absorbed,
      newHpLossCarryForward: 0,
      newHpLossDisallowed: Math.max(0,-letOutNet)
    };
  }

  if (type === 'self') {
    if (!taxRules.house.selfLimits.includes(selfOccupiedCap)) throw new RangeError('Invalid self-occupied interest ceiling.');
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
  const netHp = (nav * (1-taxRules.house.standardDeduction)) - Math.max(0, interest);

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
  const oldSetOff = Math.min(taxRules.house.interHeadLimit, totalLoss, Math.max(0, availableOldIncome));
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

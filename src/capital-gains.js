import { getTaxRules } from './rules/index.js';
// Special-Rate Capital Gains Engine (Income-tax Act, 2025 — Sections 196, 197, 198)
// Handles Resident basic exemption shortfall offset, ₹1.25L Sec 198 exemption,
// and Sec 197(3) pre-23-Jul-2024 land/building indexation grandfathering protection.
export function computeCapitalGainsTax(params,taxRules=getTaxRules()) {
  const {
    isResident,
    basicExemptionLimit,
    normalTaxableIncome,
    stcg196 = 0,               // STCG on STT-paid listed equity / equity MF / business trust (20%)
    ltcg198 = 0,               // LTCG on STT-paid listed equity / equity MF / business trust (12.5% > ₹1.25L)
    ltcg197Other = 0,          // LTCG on other assets (gold, unlisted shares, post-23-Jul-2024 property) (12.5%)
    ltcg197PropUnindexed = 0,  // LTCG on land/building acquired before 23-Jul-2024 (unindexed gain)
    ltcg197PropIndexed = null     // LTCG on land/building acquired before 23-Jul-2024 (indexed gain)
  } = params;

  const s196 = Math.max(0, stcg196);
  const s198 = Math.max(0, ltcg198);
  const s197Other = Math.max(0, ltcg197Other);
  const s197PropUnidx = Math.max(0, ltcg197PropUnindexed);
  const s197PropIdx = Math.max(0, ltcg197PropIndexed);

  // Resident unutilized basic exemption shortfall (0 for Non-Residents)
  let shortfall = isResident
    ? Math.max(0, basicExemptionLimit - Math.max(0, normalTaxableIncome))
    : 0;

  // Step 1: Offset shortfall against Sec 196 (20% rate — highest special rate first)
  const used196 = Math.min(shortfall, s196);
  shortfall -= used196;
  const taxable196 = s196 - used196;
  const tax196 = taxable196 * taxRules.capitalRates.stcg;

  // Step 2: Offset remaining shortfall against Sec 197 (12.5% rate)
  const used197Other = Math.min(shortfall, s197Other);
  shortfall -= used197Other;
  const taxable197Other = s197Other - used197Other;
  const tax197Other = taxable197Other * taxRules.capitalRates.ltcg;

  // Step 2b: Sec 197(3) Land/Building acquired before 23-Jul-2024
  const used197Prop = Math.min(shortfall, s197PropUnidx);
  shortfall -= used197Prop;
  const taxable197PropUnidx = s197PropUnidx - used197Prop;
  const tax197Prop125 = taxable197PropUnidx * taxRules.capitalRates.ltcg;

  let tax197Prop = tax197Prop125;
  let grandfatheringRelief = 0;
  if (isResident && s197PropUnidx > 0 && ltcg197PropIndexed !== null && Number.isFinite(ltcg197PropIndexed) && ltcg197PropIndexed >= 0) {
    // Indexed comparison also receives the same basic exemption shortfall offset
    const taxable197PropIdx = Math.max(0, s197PropIdx - used197Prop);
    const tax197Prop20Idx = taxable197PropIdx * taxRules.capitalRates.indexed;
    if (tax197Prop20Idx < tax197Prop125) {
      grandfatheringRelief = tax197Prop125 - tax197Prop20Idx;
      tax197Prop = tax197Prop20Idx;
    }
  }

  // Step 3: Offset remaining shortfall against Sec 198 (12.5% above ₹1,25,000)
  const used198 = Math.min(shortfall, s198);
  shortfall -= used198;
  const afterShortfall198 = s198 - used198;
  const taxable198 = Math.max(0, afterShortfall198 - taxRules.equityLtcgThreshold);
  const tax198 = taxable198 * taxRules.capitalRates.ltcg;

  const totalSpecialCgIncome = s196 + s197Other + s197PropUnidx + s198;
  const totalSpecialCgTax = tax196 + tax197Other + tax197Prop + tax198;

  return {
    totalSpecialCgIncome,
    totalSpecialCgTax,
    tax196,
    tax197Other,
    tax197Prop,
    grandfatheringRelief,
    tax198,
    taxable196,
    taxable197Other,
    taxable197PropUnidx,
    taxable198,
    shortfallUsed: used196 + used197Other + used197Prop + used198
  };
}

import { getTaxRules } from './rules/index.js';
// Chapter VIII Deductions (Income-tax Act, 2025 — Sections 122 to 154)
// Computes statutory caps and returns an itemized breakdown for the final computation sheet.
export function computeDeductions(params,taxRules=getTaxRules()) {
  const {
    isResident,
    age,
    salaryInputs = {},
    osInputs = {},
    ch8Inputs = {},
    pgbpEnabled = false
  } = params;

  const isSenior = isResident && age >= 60;

  // 1. Sec 123 / Sch XV (old 80C): Max ₹1,50,000 (Old Regime only)
  const sec123 = Math.min(taxRules.deductions.investment, Math.max(0, ch8Inputs.sec123 || 0));

  // 2. Sec 124(3) (old 80CCD(1B)): Self / Minor NPS Tier-I max ₹50,000 (Old Regime only)
  const sec124_3 = Math.min(taxRules.deductions.selfNps, Math.max(0, ch8Inputs.sec124_3 || 0));

  // 3. Sec 124(1)/(2) (old 80CCD(2)): Employer NPS capped at 14% (Govt) or 10% Old / 14% New (Other)
  const eligibleNpsSalary = Math.max(0, salaryInputs.npsEligibleSalary || 0);
  const actualEmployerNps = Math.max(0, salaryInputs.employerNps || 0);
  const empType = salaryInputs.employerType || 'private'; // 'govt' | 'private'
  const oldNpsCap = empType === 'govt' ? eligibleNpsSalary * taxRules.salary.npsGovernmentOld : eligibleNpsSalary * taxRules.salary.npsPrivateOld;
  const newNpsCap = eligibleNpsSalary * taxRules.salary.npsNew;
  const sec124_old = Math.min(actualEmployerNps, oldNpsCap);
  const sec124_new = Math.min(actualEmployerNps, newNpsCap);

  // 4. Sec 125(2) (old 80CCH): Central Govt Agniveer contribution (Allowed in BOTH regimes)
  const sec125_2 = Math.max(0, ch8Inputs.sec125_2 || 0);
  if (sec125_2>0 && (ch8Inputs.agniveerVerified!==true || sec125_2>(salaryInputs.gross||0))) throw new RangeError('Confirm eligible government Agniveer contribution included in gross salary.');

  // 5. Sec 126 (old 80D): Health Insurance & Uninsured Senior Citizen Medical Expenditure
  const selfSenior = isSenior || Boolean(ch8Inputs.spouseSenior);
  const selfCap = selfSenior ? taxRules.deductions.seniorHealth : taxRules.deductions.health;
  const parentsCap = ch8Inputs.parentsSenior ? taxRules.deductions.seniorHealth : taxRules.deductions.health;

  const selfEligible = (ch8Inputs.sec126Self || 0) + (selfSenior ? (ch8Inputs.sec126SelfMedExp || 0) : 0);
  const parentsEligible = (ch8Inputs.sec126Parents || 0) + (ch8Inputs.parentsSenior ? (ch8Inputs.sec126ParentsMedExp || 0) : 0);
  if ((ch8Inputs.sec126SelfMedExp || 0)>0 && ch8Inputs.selfUninsuredVerified!==true) throw new RangeError('Verify uninsured senior family medical expenditure and eligible non-cash payment.');
  if ((ch8Inputs.sec126ParentsMedExp || 0)>0 && ch8Inputs.parentsUninsuredVerified!==true) throw new RangeError('Verify uninsured senior parent medical expenditure and eligible non-cash payment.');
  const selfBase = Math.min(selfCap, Math.max(0, selfEligible));
  const parentsBase = Math.min(parentsCap, Math.max(0, parentsEligible));
  const preventive = Math.min(taxRules.preventiveHealthMax, Math.min(selfCap-selfBase,ch8Inputs.sec126SelfPreventive||0)+Math.min(parentsCap-parentsBase,ch8Inputs.sec126ParentsPreventive||0));
  const sec126 = selfBase + parentsBase + preventive;

  // 6. Sec 129 (old 80E), Sec 133 (old 80G), Sec 146 (old 80JJAA - allowed in BOTH if eligible)
  const sec129 = Math.max(0, ch8Inputs.sec129 || 0);
  const sec133 = Math.max(0, ch8Inputs.sec133 || 0);
  const sec146 = pgbpEnabled ? Math.max(0, ch8Inputs.sec146 || 0) : 0;
  if ((ch8Inputs.sec146 || 0) > 0 && (!pgbpEnabled || ch8Inputs.sec146Verified!==true)) throw new RangeError('Section 146 requires independently verified eligible business deduction.');
  if ((ch8Inputs.sec126SelfMedExp || 0) > 0 && !selfSenior) throw new RangeError('Medical expenditure requires an eligible senior citizen.');
  if ((ch8Inputs.sec126ParentsMedExp || 0) > 0 && !ch8Inputs.parentsSenior) throw new RangeError('Parents medical expenditure requires an eligible senior citizen.');

  // 7. Sec 153 (old 80TTA / 80TTB): Eligible bank/co-op/post-office deposit interest ONLY (excludes bonds)
  const savingsInt = Math.max(0, osInputs.savingsInterest || 0);
  const eligibleDepositFdInt = Math.max(0, osInputs.fdInterest || 0);
  const sec153 = isSenior
    ? Math.min(taxRules.deductions.seniorInterest, savingsInt + eligibleDepositFdInt)
    : Math.min(taxRules.deductions.savingsInterest, savingsInt);

  // 8. Other Chapter VIII (Sec 127/128/130/134/154)
  const otherCh8 = Math.max(0, ch8Inputs.otherCh8 || 0);

  const items = [
    { label: 'Sec 123 / Sch XV (old 80C) — Investments & Payments', old: sec123, nw: 0 },
    { label: 'Sec 124(3) (old 80CCD(1B)) — Self NPS Tier-I', old: sec124_3, nw: 0 },
    { label: 'Sec 124(1)/(2) (old 80CCD(2)) — Employer NPS', old: sec124_old, nw: sec124_new },
    { label: 'Sec 125(2) (old 80CCH) — Agniveer Corpus', old: sec125_2, nw: sec125_2 },
    { label: 'Sec 126 (old 80D) — Health Insurance & Senior Med.', old: sec126, nw: 0 },
    { label: 'Sec 129 (old 80E) — Education Loan Interest', old: sec129, nw: 0 },
    { label: 'Sec 133 (old 80G) — Eligible Donations', old: sec133, nw: 0 },
    { label: 'Sec 146 (old 80JJAA) — Additional Employee Cost', old: sec146, nw: sec146 },
    { label: 'Sec 153 (old 80TTA/80TTB) — Deposit Interest', old: sec153, nw: 0 },
    { label: 'Other Chapter VIII (Sec 127/128/130/134/154)', old: otherCh8, nw: 0 }
  ].filter(item => item.old > 0 || item.nw > 0);

  const totalOldRaw = items.reduce((sum, i) => sum + i.old, 0);
  const totalNewRaw = items.reduce((sum, i) => sum + i.nw, 0);

  return { items, totalOldRaw, totalNewRaw };
}

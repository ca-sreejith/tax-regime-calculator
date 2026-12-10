// Plain-language field help; no network requests or tax computations.
const fieldHints = {
  "taxpayerName": "Optional. Enter the name you want on the downloadable computation sheet, or leave blank for Individual Taxpayer.",
  "residentialStatus": "Section 6 — Income-tax Act, 2025. Count days in India from 1 April 2026 to 31 March 2027.\n\nResident: 182 days or more this year, OR at least 60 days this year and 365 days in the previous 4 years.\n\nExceptions: Indian citizens leaving for overseas employment or as crew of an Indian ship generally use the 182-day test. Indian citizens/persons of Indian origin visiting India also use 182 days, except where total income excluding foreign-source income exceeds ₹15 lakh: then the 60-day test becomes 120 days (plus 365 days in the previous 4 years). Special voyage day-count rules may apply.\n\nRNOR: a resident who was non-resident in 9 of the preceding 10 years OR stayed in India for 729 days or less in the preceding 7 years. Also includes qualifying visiting citizens/persons of Indian origin under the 120-day rule who stay 120–181 days, and deemed residents.\n\nDeemed resident: an Indian citizen with total income excluding foreign-source income above ₹15 lakh who is not liable to tax elsewhere by residence, domicile or similar criteria, and is not already resident under the day-count tests.\n\nROR: resident and not RNOR. Non-resident: meets neither residence nor deemed-residence rules. Section 5 governs taxable income: ROR generally includes worldwide income; RNOR includes India-taxable income and relevant foreign income from a business controlled or profession set up in India; non-residents generally include India-taxable income. Special non-resident rates and treaty relief are outside this calculator. Verify special cases professionally.",
  "dob": "Enter your actual date of birth. Age is calculated for this tax year, including the applicable 1 April birthday rule. Senior-citizen slab benefits depend on residential status.",
  "employerType": "Select Central or State Government if applicable; otherwise select Private / Other. This selection affects employer NPS deduction limits.",
  "pgbpMode": "Choose normal books-based taxable profit or an eligible presumptive scheme. Turnover alone does not establish eligibility; confirm the conditions on the next screen.",
  "filingCategory": "Choose the category applicable to your return, including audit or transfer-pricing requirements. Auto is only an ordinary/non-audit estimate; check extensions separately.",
  "salGross": "Enter annual taxable salary and allowances before standard deduction, professional tax and old-regime-only exemptions. Include employer NPS contribution if taxable. Do not enter CTC without checking its components.",
  "npsEligibleSalary": "Enter annual salary eligible for employer NPS deduction, not total CTC.",
  "employerNps": "Enter eligible employer contribution already included in gross salary. Do not include your personal NPS contribution here.",
  "profTax": "Enter professional tax actually paid during the tax year. Applied only in the old regime within the calculator's supported limit.",
  "oldRegimeExemption": "Enter independently verified old-regime-only salary exemptions. Do not include HRA calculated below or standard deduction.",
  "hraSalary": "Enter eligible salary for the same rented-occupation period as the rent and HRA amounts, not total gross salary.",
  "hraReceived": "Enter HRA actually received for the same eligible rented period.",
  "hraRent": "Enter actual eligible rent paid for that period, not monthly rent unless the other amounts also cover one month.",
  "hraCity": "Select the city of rented accommodation. This calculator supports one consistent HRA period; use an independently verified exemption for more complex cases without double counting.",
  "hpType": "Select self-occupied or let-out/deemed let-out. The current calculator supports a single property only.",
  "selfOccupiedCap": "Select the legally applicable interest ceiling based on the loan purpose and statutory conditions. Do not automatically assume the higher limit.",
  "netAnnualRent": "Enter net annual value after eligible municipal taxes, before the 30% standard deduction and loan interest.",
  "hpInterest": "Enter eligible interest on borrowed capital, not EMI or principal repayment.",
  "netProfit": "Enter independently computed annual taxable ordinary business or professional profit before Chapter VIII deductions. Use a negative amount for an eligible ordinary business loss.",
  "netProfitNew": "Leave blank only if taxable profit is identical under both regimes. Otherwise enter the independently computed new-regime amount, including applicable disallowances.",
  "cashTurnover": "Enter total annual business turnover, including eligible digital and cash receipts. Do not add digital turnover again.",
  "digitalTurnover": "Enter qualifying digital receipts included in total turnover that are eligible for the 6% rate.",
  "adCashReceipts": "Enter cash and other receipts treated as cash for the enhanced-turnover eligibility check. This is part of total turnover.",
  "profReceipts": "Enter total annual gross receipts from an eligible specified profession.",
  "adaCashReceipts": "Enter cash and cash-equivalent receipts included in professional gross receipts for the enhanced-limit check.",
  "lightVehicleMonths": "Enter the total eligible vehicle-months for non-heavy goods vehicles across the tax year.",
  "heavyVehicleTonMonths": "Enter verified heavy-vehicle ton-months, using statutory weight and month-counting rules.",
  "maxVehicles": "Enter the highest number of goods carriages owned at any time during the year, not the average.",
  "actualProfit": "Enter actual profit claimed, if higher than the presumptive minimum. A lower-profit claim needs a separate review.",
  "sec146": "Enter independently verified eligible employment-related deduction, not total wages or employee cost.",
  "stcg196": "Enter net short-term gains or eligible losses under Section 196. Do not enter sale proceeds.",
  "ltcg198": "Enter net eligible equity long-term gains before the annual ₹1.25 lakh threshold. The calculator applies the threshold; do not deduct it twice.",
  "ltcg197Other": "Enter eligible net long-term gains or losses under Section 197 other than equity under Section 198 and property entered separately.",
  "otherStcg": "Enter net eligible short-term gains or losses taxed at normal slab rates.",
  "ltcg197PropUnindexed": "Enter independently computed unindexed long-term gain on eligible land/building acquired before 23 July 2024. Do not enter sale proceeds.",
  "ltcg197PropIndexed": "Optional. Enter independently verified indexed gain for eligible property comparison; leave blank if not applicable. Complex cases need review.",
  "savingsInterest": "Enter gross eligible savings-account interest, before any Chapter VIII deduction.",
  "fdInterest": "Enter gross eligible deposit interest from banks or post offices. Do not include bond interest here.",
  "dividend": "Enter taxable dividend before TDS. Non-resident special dividend rates are outside this calculator's scope.",
  "otherOs": "Enter taxable ordinary slab-rate income not included in another field, such as taxable bond interest.",
  "familyPension": "Enter gross taxable family pension, not your own employment pension. The calculator applies the applicable deduction.",
  "lotteryWinnings": "Enter verified taxable winnings before tax withheld, not the after-TDS amount.",
  "onlineGamingNetWinnings": "Enter independently computed taxable net winnings, not total deposits or withdrawals.",
  "vdaTaxableGain": "Enter independently verified taxable virtual digital asset gains; do not enter gross sale proceeds or offset ineligible losses.",
  "sec123": "Enter total eligible investments/payments under Section 123 before the overall ₹1.5 lakh cap. Old regime only.",
  "sec124_3": "Enter eligible additional personal NPS contribution without duplicating amounts entered under Section 123. Old regime only.",
  "sec126Self": "Enter eligible self/family insurance or health scheme amount, with applicable payment and proportionate-year conditions verified.",
  "sec126SelfMedExp": "Enter qualifying medical expenditure for an uninsured eligible senior citizen in the self/family group; confirm eligibility below.",
  "sec126SelfPreventive": "Enter eligible preventive health check-up payments for self/family. The shared ₹5,000 cap and group limits are applied automatically.",
  "sec126Parents": "Enter eligible parent insurance amount, not the combined family amount. Select parent senior status on the first page if applicable.",
  "sec126ParentsMedExp": "Enter eligible medical expenditure for uninsured senior parents and confirm eligibility below.",
  "sec126ParentsPreventive": "Enter eligible parent preventive check-up payments. The ₹5,000 preventive cap is shared with self/family.",
  "sec129": "Enter independently verified eligible education loan interest, not principal or total EMI.",
  "sec133": "Enter the actual eligible donation deduction after applicable percentage and qualifying limits, not automatically the donation amount.",
  "sec125_2": "Enter the eligible government Agniveer contribution already included in gross salary and confirm the conditions below.",
  "otherCh8": "Enter only independently verified additional eligible old-regime Chapter VIII deductions not already entered elsewhere. Do not double count.",
  "bf_old_house": "Enter independently verified unexpired brought-forward eligible house-property loss available under the old regime. Confirm eligibility for this regime below.",
  "bf_old_business": "Enter independently verified unexpired brought-forward eligible ordinary business loss available under the old regime. Confirm eligibility for this regime below.",
  "bf_old_shortCapital": "Enter independently verified unexpired brought-forward eligible short-term capital loss available under the old regime. Confirm eligibility for this regime below.",
  "bf_old_longCapital": "Enter independently verified unexpired brought-forward eligible long-term capital loss available under the old regime. Confirm eligibility for this regime below.",
  "bf_new_house": "Enter independently verified unexpired brought-forward eligible house-property loss available under the new regime. Confirm eligibility for this regime below.",
  "bf_new_business": "Enter independently verified unexpired brought-forward eligible ordinary business loss available under the new regime. Confirm eligibility for this regime below.",
  "bf_new_shortCapital": "Enter independently verified unexpired brought-forward eligible short-term capital loss available under the new regime. Confirm eligibility for this regime below.",
  "bf_new_longCapital": "Enter independently verified unexpired brought-forward eligible long-term capital loss available under the new regime. Confirm eligibility for this regime below."
};
const checkboxHints = {
  "spouseSenior": "Select only if your spouse meets the applicable resident senior-citizen conditions. Used for the health deduction group.",
  "parentsSenior": "Select if the parent health deduction qualifies for the senior-citizen limit; verify eligibility.",
  "salEnabled": "Salary from employment and own pension. Select only if applicable.",
  "hpEnabled": "Income or eligible loss from house property. Single property or multiple properties using independently verified aggregate annual values and eligible interest.",
  "pgbpEnabled": "Ordinary business or professional income, including eligible presumptive computation.",
  "cgEnabled": "Taxable gains or eligible capital losses on transfers of assets.",
  "osEnabled": "Interest, dividends, family pension and other taxable income.",
  "hraEligible": "Confirm actual rented occupation and all applicable HRA conditions.",
  "presumptiveEligible": "Confirm all eligibility requirements; the calculator does not determine eligibility solely from turnover.",
  "claimLower": "Select only if you intend to claim a lower profit than the presumptive minimum; this requires separate review.",
  "sec146Verified": "Confirm the amount has been independently computed and the eligibility conditions are satisfied.",
  "specialIncomeVerified": "Confirm the taxable amounts and applicable classification before calculation.",
  "selfUninsuredVerified": "Confirm qualifying uninsured senior-citizen medical expenditure and payment conditions.",
  "parentsUninsuredVerified": "Confirm qualifying uninsured senior-parent medical expenditure and payment conditions.",
  "agniveerVerified": "Confirm eligible government contribution is included in gross salary.",
  "bf_old_eligible": "Confirm the losses remain eligible and unexpired under the old regime.",
  "bf_new_eligible": "Confirm the losses remain eligible and unexpired under the new regime.",
  "unsupportedScenario": "Select if your case is beyond the calculator's verified scope. Do not rely on an approximate computation."
};
export function initializeFieldHelp() {
  let open=null;
  function close() { if(!open)return; open.button.setAttribute('aria-expanded','false'); open.tip.hidden=true; open=null; }
  function add(label,id,description) {
    if(!label || !description) return;
    const row=document.createElement('div'); row.className='label-help';
    label.before(row); row.append(label);
    const control=document.createElement('span'); control.className='help-control'; row.append(control);
    const button=document.createElement('button'); button.type='button'; button.className='help-button'; button.textContent='?';
    button.setAttribute('aria-label','Help: '+label.textContent.trim()); button.setAttribute('aria-expanded','false');
    const tip=document.createElement('span'); tip.className='help-text'; tip.id='help-'+id; tip.hidden=true; tip.textContent=description;
    button.setAttribute('aria-controls',tip.id); control.append(button,tip);
    const field=document.getElementById(id);
    field.setAttribute('aria-describedby',[field.getAttribute('aria-describedby'),tip.id].filter(Boolean).join(' '));
    button.addEventListener('click',()=>{ const wasOpen=open?.button===button; close(); if(!wasOpen){ tip.hidden=false; button.setAttribute('aria-expanded','true'); open={button,tip}; } });
    button.addEventListener('keydown',e=>{if(e.key==='Escape'){close();button.focus();}});
  }
  for(const [id,description] of Object.entries(fieldHints)) add(document.querySelector('label[for="'+id+'"]'),id,description);
  for(const [id,description] of Object.entries(checkboxHints)) add(document.getElementById(id)?.closest('label'),id,description);
  document.addEventListener('click',e=>{if(open&&!open.button.contains(e.target)&&!open.tip.contains(e.target))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){const button=open.button;close();button.focus();}});
}

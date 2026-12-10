import { getTaxRules } from './rules/index.js';
// Transaction-level helpers for TY 2026-27. Inputs are rupees, not strings.
// Legal references: Income-tax Act 2025 ss. 21, 22, 63, 72, 196–198.
const money=(v,name)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>Number.MAX_SAFE_INTEGER)throw new RangeError('Invalid '+name);return v;};
const flag=(v,name)=>{if(typeof v!=='boolean')throw new TypeError('Confirm '+name);return v;};
const date=(v)=>{if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))throw new RangeError('Enter ISO dates');const d=new Date(v+'T00:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==v)throw new RangeError('Invalid transaction date');return d;};
export function computePropertyDetails(properties,taxRules=getTaxRules()) {
 if(!Array.isArray(properties)||properties.length===0)throw new RangeError('Add at least one property');
 let selfCount=0, highInterest=0, lowInterest=0, letOutNet=0;
 const rows=properties.map(p=>{
  if(!p||typeof p!=='object'||p.verified!==true)throw new RangeError('Verify property classification and interest eligibility');
  if(p.type==='recovery'){
   const recovered=money(p.recoveredRent??0,'arrears or recovered unrealised rent attributable to taxpayer');
   const net=recovered*(1-taxRules.house.standardDeduction);
   letOutNet+=net;
   return {type:p.type,recovered,oldIncome:net,newIncome:net};
  }
  const current=money(p.interest??0,'current interest'),prior=money(p.priorInterest??0,'eligible pre-construction interest');
  const instalment=money(p.priorInstalment??0,'pre-construction instalment number');
  if(!Number.isInteger(instalment)||instalment>taxRules.property.preConstructionInstalments||(!instalment&&prior>0))throw new RangeError('Pre-construction interest requires instalment 1 to 5');
  const interest=current+(instalment?prior/taxRules.property.preConstructionInstalments:0);
  const share=money(p.share??100,'ownership percentage')/100;
  if(share<=0||share>1)throw new RangeError('Ownership share must exceed zero and not exceed 100%');
  if(p.type==='self'){
   if((p.actualRent??0)>0||(p.unrealisedRent??0)>0||p.vacancy===true)throw new RangeError('Self-occupied nil-value property cannot have actual rent or vacancy relief');
   selfCount++;
   const ceiling=p.ceiling;
   if(!taxRules.house.selfLimits.includes(ceiling))throw new RangeError('Confirm applicable self-occupied interest ceiling');
   const allowed=Math.min(ceiling,interest*share);
   if(ceiling===taxRules.house.selfLimits[0]) lowInterest+=allowed; else highInterest+=allowed;
   return {type:p.type,nav:0,interest:interest*share,oldIncome:-allowed,newIncome:0};
  }
  if(!['letout','deemed'].includes(p.type))throw new RangeError('Invalid property classification');
  const expected=money(p.expectedRent??0,'verified expected annual rent');
  const rent=money(p.actualRent??0,'actual annual rent');
  const unrealised=money(p.unrealisedRent??0,'eligible unrealised rent');
  const vacancy=flag(p.vacancy??false,'vacancy status');
  if(unrealised>rent||(unrealised>0&&p.unrealisedVerified!==true))throw new RangeError('Verify unrealised rent eligibility');
  if(p.type==='deemed'&&(rent||vacancy||unrealised))throw new RangeError('Deemed let-out property cannot use actual rent or vacancy inputs');
  const actual=rent-unrealised;
  const gav=p.type==='letout'&&vacancy&&actual<expected?actual:Math.max(expected,actual);
  const municipal=money(p.municipalTaxes??0,'owner-paid municipal taxes');
  // Negative NAV treatment is reserved for separate statutory reconciliation.
  if(municipal>gav)throw new RangeError('Municipal taxes above annual value require separate review');
  const nav=(gav-municipal)*share;
  const net=nav*(1-taxRules.house.standardDeduction)-interest*share;
  letOutNet+=net;
  return {type:p.type,gav:gav*share,nav,interest:interest*share,oldIncome:net,newIncome:net};
 });
 if(selfCount>taxRules.property.maxSelfOccupied)throw new RangeError('Only two qualifying houses can have nil annual value');
 const selfInterest=Math.min(taxRules.house.selfLimits[1],highInterest+Math.min(taxRules.house.selfLimits[0],lowInterest));
 return {rows,selfCount,selfInterest,letOutNet,oldNet:letOutNet-selfInterest,newNet:letOutNet};
}
export function computeDirectCapitalGains(transactions,taxRules=getTaxRules()) {
 if(!Array.isArray(transactions)||transactions.length===0)throw new RangeError('Add at least one sale transaction');
 const buckets={otherStcg:0,stcg196:0,ltcg198:0,ltcg197Other:0};
 let bondExemption=0;
 const rows=transactions.map(t=>{
  if(!t||t.verified!==true)throw new RangeError('Verify classification, costs and consideration under the applicable provisions');
  const bought=date(t.acquired),sold=date(t.sold);
  if(bought>sold||t.sold<taxRules.start||t.sold>taxRules.end)throw new RangeError('Transfer must fall in TY 2026-27, after acquisition');
  const kind=t.kind;
  if(!['sttEquity','listedOther','ordinary24','deemedShort','landBuilding'].includes(kind))throw new RangeError('Unsupported asset class');
  const months=['sttEquity','listedOther'].includes(kind)?taxRules.capitalTransactions.listedMonths:taxRules.capitalTransactions.ordinaryMonths;
  const anniversary=new Date(bought);const day=anniversary.getUTCDate();anniversary.setUTCDate(1);anniversary.setUTCMonth(anniversary.getUTCMonth()+months);const last=new Date(Date.UTC(anniversary.getUTCFullYear(),anniversary.getUTCMonth()+1,0)).getUTCDate();anniversary.setUTCDate(Math.min(day,last));
  const long=kind!=='deemedShort'&&sold>anniversary;
  if(kind==='landBuilding'&&long&&t.acquired<taxRules.capitalTransactions.propertyCutoff)throw new RangeError('Pre-23 July 2024 land/building requires the indexed comparison workflow');
  if(kind==='sttEquity'&&t.acquired<taxRules.capitalTransactions.equityCostCutoff)throw new RangeError('Pre-February 2018 equity requires grandfathered cost verification outside direct-sale mode');
  const consideration=money(t.consideration,'statutory sale consideration'),cost=money(t.cost,'eligible acquisition cost'),improvement=money(t.improvement??0,'eligible improvement cost'),expense=money(t.transferExpense??0,'eligible transfer expenses excluding STT');
  const gain=consideration-cost-improvement-expense;
  const key=kind==='sttEquity'?(long?'ltcg198':'stcg196'):(long?'ltcg197Other':'otherStcg');
  const house82=money(t.house82??0,'verified eligible section 82 investment or deposit');
  const bonds85=money(t.bonds85??0,'verified eligible section 85 investment');
  const house86=money(t.house86??0,'verified eligible section 86 investment or deposit');
  const previous85=money(t.previous85??0,'other section 85 investment counted against limit');
  const exemptions=[house82,bonds85,house86].filter(v=>v>0);
  if(exemptions.length>1)throw new RangeError('Combined exemptions on one transfer require separate verification');
  let exemption=0;
  if(exemptions.length){
   if(t.exemptionVerified!==true||!long||gain<=0)throw new RangeError('Verify exemption eligibility, dates and positive long-term gain');
   if(house82){if(kind!=='landBuilding'||t.residentialHouse!==true)throw new RangeError('Section 82 requires qualifying residential house');exemption=Math.min(gain,house82,taxRules.capitalTransactions.houseInvestmentCap);}
   if(bonds85){
    if(kind!=='landBuilding')throw new RangeError('Section 85 requires land or building');
    const investment=date(t.bondDate);
    const deadline=new Date(sold);const d=deadline.getUTCDate();deadline.setUTCDate(1);deadline.setUTCMonth(deadline.getUTCMonth()+taxRules.capitalTransactions.bondMonths);deadline.setUTCDate(Math.min(d,new Date(Date.UTC(deadline.getUTCFullYear(),deadline.getUTCMonth()+1,0)).getUTCDate()));
    if(investment<sold||investment>deadline)throw new RangeError('Section 85 investment outside six-month window');
    if(previous85+bonds85+bondExemption>taxRules.capitalTransactions.bondInvestmentCap)throw new RangeError('Section 85 aggregate investment ceiling exceeded');
    bondExemption+=bonds85;exemption=Math.min(gain,bonds85);
   }
   if(house86){
    if(t.residentialHouse===true)throw new RangeError('Section 86 excludes residential house transfers');
    const net=consideration-expense;
    if(net<=0)throw new RangeError('Invalid net consideration for Section 86');
    exemption=gain*Math.min(1,Math.min(house86,taxRules.capitalTransactions.houseInvestmentCap)/net);
   }
  }
  const taxableGain=gain-exemption;
  buckets[key]+=taxableGain;
  return {kind,long,gain,exemption,taxableGain,key};
 });
 return {buckets,rows};
}
export function computeRegularBusiness(input,taxRules=getTaxRules()) {
 if(!input||input.verified!==true||input.nonAuditVerified!==true)throw new RangeError('Confirm non-audit status and verified business adjustments');
 const kind=input.kind;
 if(!['business','profession'].includes(kind))throw new RangeError('Choose business or profession');
 const turnover=money(input.turnover,'gross turnover / receipts');
 const receipts=money(input.allReceipts,'total receipts for audit test');
 const payments=money(input.allPayments,'total payments for audit test');
 const cashReceipts=money(input.cashReceipts,'cash receipts');
 const cashPayments=money(input.cashPayments,'cash payments');
 if(receipts<turnover||cashReceipts>receipts||cashPayments>payments)throw new RangeError('Reconcile audit threshold inputs');
 const enhanced=cashReceipts<=receipts*taxRules.audit.cashFraction&&cashPayments<=payments*taxRules.audit.cashFraction;
 const limit=kind==='profession'?taxRules.audit.professionLimit:enhanced?taxRules.audit.businessEnhancedLimit:taxRules.audit.businessLimit;
 if(turnover>limit)throw new RangeError('Tax audit turnover/receipts threshold exceeded; outside Version 1.0 scope');
 const profit=turnover+money(input.otherIncome??0,'other business income')-money(input.expenses??0,'book expenses');
 const bookDep=money(input.bookDepreciation??0,'book depreciation already included in expenses');
 const personal=money(input.personalExpense??0,'personal expenditure included in expenses');
 const tax=money(input.incomeTaxExpense??0,'income tax included in expenses');
 if(bookDep+personal+tax>input.expenses)throw new RangeError('Identified add-backs exceed book expenses');
 const depreciationOld=computeSimpleDepreciation(input.depreciationBlocksOld??[],taxRules);
 const depreciationNew=computeSimpleDepreciation(input.depreciationBlocksNew??input.depreciationBlocksOld??[],taxRules);
 if((depreciationOld>0||depreciationNew>0||bookDep>0)&&input.depreciationVerified!==true)throw new RangeError('Verify block classification, opening WDV and no disposals or special adjustments');
 const result=(regime,dep)=>profit+bookDep+personal+tax+money(input['addBack'+regime]??0,'other verified tax add-backs')-dep-money(input['deduct'+regime]??0,'other verified tax deductions');
 return {old:result('Old',depreciationOld),new:result('New',depreciationNew),auditThreshold:limit,bookProfit:profit,depreciationOld,depreciationNew};
}

export function computeSimpleDepreciation(blocks,taxRules=getTaxRules()) {
 if(!Array.isArray(blocks))throw new TypeError('Depreciation blocks must be an array');
 return blocks.reduce((sum,b)=>{
  if(!b||b.verified!==true)throw new RangeError('Verify statutory depreciation rate and eligible WDV');
  const rate=money(b.rate,'verified prescribed block rate');
  if(rate>taxRules.business.ordinaryDepreciationMaxRate)throw new RangeError('Special depreciation rate outside supported scope');
  const opening=money(b.opening??0,'opening WDV'),full=money(b.full??0,'eligible additions used at least 180 days'),half=money(b.half??0,'eligible additions used less than 180 days');
  if(b.disposals||b.additionalDepreciation)throw new RangeError('Disposals or additional depreciation require separate computation');
  return sum+(opening+full+half*taxRules.business.shortUseFraction)*rate/100;
 },0);
}
export function computeOtherSourceDetails(os,taxRules=getTaxRules()){
 const gifts=money(os.nonExemptMoneyGifts??0,'aggregate non-exempt money gifts');
 const recovered=money(os.enhancedCompInterest??0,'eligible enhanced compensation interest');
 const propertyGifts=money(os.verifiedPropertyGiftIncome??0,'verified taxable property gift amount');
 if((gifts||recovered||propertyGifts)&&os.otherDetailsVerified!==true)throw new RangeError('Verify gift exclusions, property valuation and compensation-interest classification');
 return {taxableMoneyGifts:gifts>taxRules.otherSources.moneyGiftThreshold?gifts:0,taxablePropertyGifts:propertyGifts,taxableCompInterest:recovered*(1-taxRules.otherSources.compensationInterestDeduction)};
}

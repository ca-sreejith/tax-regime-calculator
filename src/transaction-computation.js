// Transaction-level helpers for TY 2026-27. Inputs are rupees, not strings.
// Legal references: Income-tax Act 2025 ss. 21, 22, 63, 72, 196–198.
const money=(v,name)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>Number.MAX_SAFE_INTEGER)throw new RangeError('Invalid '+name);return v;};
const flag=(v,name)=>{if(typeof v!=='boolean')throw new TypeError('Confirm '+name);return v;};
const date=(v)=>{if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))throw new RangeError('Enter ISO dates');const d=new Date(v+'T00:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==v)throw new RangeError('Invalid transaction date');return d;};
export function computePropertyDetails(properties) {
 if(!Array.isArray(properties)||properties.length===0)throw new RangeError('Add at least one property');
 let selfCount=0, highInterest=0, lowInterest=0, letOutNet=0;
 const rows=properties.map(p=>{
  if(!p||typeof p!=='object'||p.verified!==true)throw new RangeError('Verify property classification and interest eligibility');
  const current=money(p.interest??0,'current interest'),prior=money(p.priorInterest??0,'eligible pre-construction interest');
  const instalment=money(p.priorInstalment??0,'pre-construction instalment number');
  if(!Number.isInteger(instalment)||instalment>5||(!instalment&&prior>0))throw new RangeError('Pre-construction interest requires instalment 1 to 5');
  const interest=current+(instalment?prior/5:0);
  const share=money(p.share??100,'ownership percentage')/100;
  if(share<=0||share>1)throw new RangeError('Ownership share must exceed zero and not exceed 100%');
  if(p.type==='self'){
   if((p.actualRent??0)>0||(p.unrealisedRent??0)>0||p.vacancy===true)throw new RangeError('Self-occupied nil-value property cannot have actual rent or vacancy relief');
   selfCount++;
   const ceiling=p.ceiling;
   if(![30000,200000].includes(ceiling))throw new RangeError('Confirm applicable self-occupied interest ceiling');
   const allowed=Math.min(ceiling,interest*share);
   if(ceiling===30000) lowInterest+=allowed; else highInterest+=allowed;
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
  const net=nav*.7-interest*share;
  letOutNet+=net;
  return {type:p.type,gav:gav*share,nav,interest:interest*share,oldIncome:net,newIncome:net};
 });
 if(selfCount>2)throw new RangeError('Only two qualifying houses can have nil annual value');
 const selfInterest=Math.min(200000,highInterest+Math.min(30000,lowInterest));
 return {rows,selfCount,selfInterest,letOutNet,oldNet:letOutNet-selfInterest,newNet:letOutNet};
}
export function computeDirectCapitalGains(transactions) {
 if(!Array.isArray(transactions)||transactions.length===0)throw new RangeError('Add at least one sale transaction');
 const buckets={otherStcg:0,stcg196:0,ltcg198:0,ltcg197Other:0};
 const rows=transactions.map(t=>{
  if(!t||t.verified!==true)throw new RangeError('Verify classification, costs and consideration under the applicable provisions');
  const bought=date(t.acquired),sold=date(t.sold);
  if(bought>sold||t.sold<'2026-04-01'||t.sold>'2027-03-31')throw new RangeError('Transfer must fall in TY 2026-27, after acquisition');
  const kind=t.kind;
  if(!['sttEquity','listedOther','ordinary24','deemedShort','landBuilding'].includes(kind))throw new RangeError('Unsupported asset class');
  const months=['sttEquity','listedOther'].includes(kind)?12:24;
  const anniversary=new Date(bought);const day=anniversary.getUTCDate();anniversary.setUTCDate(1);anniversary.setUTCMonth(anniversary.getUTCMonth()+months);const last=new Date(Date.UTC(anniversary.getUTCFullYear(),anniversary.getUTCMonth()+1,0)).getUTCDate();anniversary.setUTCDate(Math.min(day,last));
  const long=kind!=='deemedShort'&&sold>anniversary;
  if(kind==='landBuilding'&&long&&t.acquired<'2024-07-23')throw new RangeError('Pre-23 July 2024 land/building requires the indexed comparison workflow');
  if(kind==='sttEquity'&&t.acquired<'2018-02-01')throw new RangeError('Pre-February 2018 equity requires grandfathered cost verification outside direct-sale mode');
  const consideration=money(t.consideration,'statutory sale consideration'),cost=money(t.cost,'eligible acquisition cost'),improvement=money(t.improvement??0,'eligible improvement cost'),expense=money(t.transferExpense??0,'eligible transfer expenses excluding STT');
  const gain=consideration-cost-improvement-expense;
  const key=kind==='sttEquity'?(long?'ltcg198':'stcg196'):(long?'ltcg197Other':'otherStcg');
  buckets[key]+=gain;
  return {kind,long,gain,key};
 });
 return {buckets,rows};
}
export function computeRegularBusiness(input) {
 if(!input||input.verified!==true||input.nonAuditVerified!==true)throw new RangeError('Confirm non-audit status and verified business adjustments');
 const kind=input.kind;
 if(!['business','profession'].includes(kind))throw new RangeError('Choose business or profession');
 const turnover=money(input.turnover,'gross turnover / receipts');
 const receipts=money(input.allReceipts,'total receipts for audit test');
 const payments=money(input.allPayments,'total payments for audit test');
 const cashReceipts=money(input.cashReceipts,'cash receipts');
 const cashPayments=money(input.cashPayments,'cash payments');
 if(receipts<turnover||cashReceipts>receipts||cashPayments>payments)throw new RangeError('Reconcile audit threshold inputs');
 const enhanced=cashReceipts<=receipts*.05&&cashPayments<=payments*.05;
 const limit=kind==='profession'?5000000:enhanced?100000000:10000000;
 if(turnover>limit)throw new RangeError('Tax audit turnover/receipts threshold exceeded; outside Version 1.0 scope');
 const profit=turnover+money(input.otherIncome??0,'other business income')-money(input.expenses??0,'book expenses');
 const result=regime=>profit+money(input['addBack'+regime]??0,'verified tax add-backs')-money(input['deduct'+regime]??0,'verified tax deductions');
 return {old:result('Old'),new:result('New'),auditThreshold:limit,bookProfit:profit};
}

// Browser forms for detailed calculation modes. The computation lives in the engine.
const fields={
 property:[
 ['type','Classification','select',[['letout','Let-out'],['deemed','Deemed let-out'],['self','Eligible self-occupied'],['recovery','Arrears / recovered unrealised rent (your share)']]],
 ['recoveredRent','Arrears / recovered unrealised rent (your share, ₹)','number',0],
 ['share','Ownership share (%)','number',100],
 ['expectedRent','Statutory expected annual rent (whole property, ₹)','number',0],
 ['actualRent','Actual rent received/receivable (whole property, ₹)','number',0],
 ['vacancy','Actual rent shortfall caused by qualifying vacancy','checkbox'],
 ['unrealisedRent','Eligible unrealised rent (₹)','number',0],
 ['unrealisedVerified','Unrealised rent conditions verified','checkbox'],
 ['municipalTaxes','Owner-paid municipal taxes (₹)','number',0],
 ['interest','Eligible current-year loan interest (₹)','number',0],
 ['priorInterest','Eligible total pre-construction interest (₹)','number',0],
 ['priorInstalment','Pre-construction instalment number (0 if none, 1–5)','number',0],
 ['ceiling','Self-occupied eligible ceiling','select',[['200000','₹2,00,000'],['30000','₹30,000']]],
 ['verified','Property classification, eligibility and amounts verified','checkbox']
 ],
 capital:[
 ['kind','Asset category','select',[['sttEquity','Eligible STT equity / equity fund / trust'],['listedOther','Other qualifying listed securities / 12-month assets'],['ordinary24','Ordinary 24-month asset'],['deemedShort','Statutorily deemed short-term asset (verified)'],['landBuilding','Land/building']]],
 ['acquired','Acquisition date','date'],['sold','Transfer date','date'],
 ['consideration','Statutory sale consideration (₹)','number',0],['cost','Eligible cost of acquisition (₹)','number',0],
 ['improvement','Eligible improvement cost (₹)','number',0],['transferExpense','Allowable transfer expenses excluding STT (₹)','number',0],
 ['residentialHouse','Original asset is qualifying residential house','checkbox'],
 ['house82','Section 82 eligible residential house investment / CGAS (₹)','number',0],
 ['bonds85','Section 85 qualifying bond investment (₹)','number',0],['bondDate','Qualifying bond investment date','date'],
 ['previous85','Other bond investments counted toward aggregate ceiling (₹)','number',0],
 ['house86','Section 86 eligible residential house investment / CGAS (₹)','number',0],
 ['exemptionVerified','All exemption conditions, time limits, ownership, deposit and investment limits verified; no double claim','checkbox'],
 ['verified','Asset, dates, statutory consideration and eligible costs verified; no unsupported cost or exemption rule','checkbox']
 ],
 business:[
 ['kind','Activity','select',[['business','Business'],['profession','Profession']]],
 ['turnover','Turnover / gross receipts (₹)','number',0],['otherIncome','Other business income (₹)','number',0],
 ['expenses','Total book expenses including book depreciation (₹)','number',0],
 ['allReceipts','Total receipts for audit cash test (₹)','number',0],['cashReceipts','Cash / non-account-payee receipts (₹)','number',0],
 ['allPayments','Total payments for audit cash test (₹)','number',0],['cashPayments','Cash / non-account-payee payments (₹)','number',0],
 ['bookDepreciation','Book depreciation included in expenses (₹)','number',0],
 ['personalExpense','Personal expenditure included in expenses (₹)','number',0],
 ['incomeTaxExpense','Income tax included in expenses (₹)','number',0],
 ['depRate','Verified prescribed depreciation rate (%) — one ordinary block','number',0],
 ['depOpeningOld','Opening tax WDV — old regime (₹)','number',0],
 ['depOpeningNew','Opening tax WDV — new regime (₹)','number',0],
 ['depFull','Eligible additions used at least 180 days (₹)','number',0],
 ['depHalf','Eligible additions used less than 180 days (₹)','number',0],
 ['depreciationVerified','Verify ordinary block, rate, use and WDV; no disposals or special depreciation','checkbox'],
 ['addBackOld','Old regime other verified tax add-backs (₹)','number',0],['deductOld','Old regime other verified tax deductions (₹)','number',0],
 ['addBackNew','New regime other verified tax add-backs (₹)','number',0],['deductNew','New regime other verified tax deductions (₹)','number',0],
 ['nonAuditVerified','Tax audit not applicable, including presumptive history and other statutory tests','checkbox'],
 ['verified','All book-to-tax adjustments independently verified','checkbox']
 ]
};
const config=[
 {mode:'hpDetailed',panel:'hpPanel',host:'hpDetails',kind:'property',legacy:'#hpPanel > .grid-2'},
 {mode:'cgDetailed',panel:'cgPanel',host:'cgDetails',kind:'capital',legacy:'#cgPanel > .grid-2'},
 {mode:'businessDetailed',panel:'pgbpPanel',host:'businessDetails',kind:'business',legacy:'#pgbpNormalInputs'}
];
function makeRow(kind,host,notify){
 const row=document.createElement('fieldset');row.dataset.detailRow=kind;row.className='panel';const legend=document.createElement('legend');legend.textContent=kind==='business'?'Regular books reconciliation':kind==='property'?'Property':'Sale transaction';row.append(legend);
 const grid=document.createElement('div');grid.className='grid-2';row.append(grid);
 for(const [key,label,type,defaultValue] of fields[kind]){
  const wrap=document.createElement('label');wrap.style.display='block';const title=document.createElement('span');title.textContent=label;
  const el=document.createElement(type==='select'?'select':'input');el.dataset.detailKey=key;
  if(type==='select')for(const [value,name] of defaultValue){const opt=document.createElement('option');opt.value=value;opt.textContent=name;el.append(opt);}
  else {el.type=type;if(type==='number'){el.min='0';el.step='any';el.value=String(defaultValue??0);}}
  if(type==='checkbox'){wrap.append(el,title);}else wrap.append(title,el);
  grid.append(wrap);
 }
 if(kind!=='business'){const remove=document.createElement('button');remove.type='button';remove.className='btn secondary';remove.textContent='Remove';remove.addEventListener('click',()=>{row.remove();notify();});row.append(remove);}
 host.append(row);
}
export function initializeDetailedForms(notify){
 for(const c of config){const host=document.getElementById(c.host);const rows=host.querySelector('[data-detail-rows]');
  makeRow(c.kind,rows,notify);
  host.querySelector('[data-add-row]')?.addEventListener('click',()=>{makeRow(c.kind,rows,notify);notify();});
  // Initial inputs are handled by the delegated listener (including new rows).
  host.addEventListener('input',notify);host.addEventListener('change',notify);
 }
}
export function syncDetailedForms(){
 for(const c of config){const available=c.kind!=='business'||document.getElementById('pgbpMode').value==='normal';
  document.getElementById(c.mode).closest('label').classList.toggle('hidden',!available);
  const on=available&&document.getElementById(c.mode).checked;
  document.getElementById(c.host).classList.toggle('hidden',!on);
  if(c.kind!=='business'||available)document.querySelector(c.legacy).classList.toggle('hidden',on);
 }
}
export function readDetailedRows(id){
 const host=document.getElementById(id);
 return [...host.querySelectorAll('[data-detail-row]')].map(row=>Object.fromEntries([...row.querySelectorAll('[data-detail-key]')].map(el=>{
  let v=el.type==='checkbox'?el.checked:el.type==='number'?Number(el.value):el.value;
  if(el.validity.badInput||el.type==='number'&&(!Number.isFinite(v)||v<0))throw new RangeError('Invalid detailed input');
  if(el.dataset.detailKey==='ceiling')v=Number(v);
  return [el.dataset.detailKey,v];
 })));
}

export function readBusinessDetails(){
 const p=readDetailedRows('businessDetails')[0];
 const block=opening=>({opening,rate:p.depRate,full:p.depFull,half:p.depHalf,verified:p.depreciationVerified});
 if(p.depRate||p.depOpeningOld||p.depOpeningNew||p.depFull||p.depHalf){
  if(!p.depRate)throw new RangeError('Enter verified depreciation rate for the block');
  p.depreciationBlocksOld=[block(p.depOpeningOld)];
  p.depreciationBlocksNew=[block(p.depOpeningNew)];
 }
 return p;
}

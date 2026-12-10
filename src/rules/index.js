import { TY2026 } from './ty-2026-27.js';

// Explicit registration only; never extrapolate a year or confuse AY with TY.
export const DEFAULT_YEAR = '2026-27';
const registry = Object.freeze({'2026-27':TY2026});
const required=['old','new','cess','specialIncomeRate','familyPension','capitalRates','equityLtcgThreshold','house','surcharge','deductions','salary','hra','presumptive','preventiveHealthMax','dueDates','property','capitalTransactions','audit','business','otherSources','roundingUnit','sections','sourceReview'];
export function validateRules(r, key=r?.id) {
 if(!r||r.id!==key||r.yearType!=='TY'||r.act!==2025)throw new RangeError('Tax-year/Act mismatch: '+key);
 if(!/^\d{4}-\d{2}$/.test(key)||r.start!==key.slice(0,4)+'-04-01'||r.end!==String(Number(key.slice(0,4))+1)+'-03-31')throw new RangeError('Invalid tax-year dates');
 for(const k of required)if(!Object.hasOwn(r,k)||r[k]==null)throw new RangeError('Missing rule: '+k);
 for(const rows of [r.old.slabs,r.old.seniorSlabs,r.old.superSeniorSlabs,r.new.slabs]){
  if(!Array.isArray(rows)||rows.length<2||rows[0][1]!==0||rows.at(-1)[0]!==Infinity)throw new RangeError('Malformed slabs');
  let prev=0,rate=-1;
  for(const [limit,value] of rows){if(!(limit>prev)||!Number.isFinite(value)||value<rate||value<0||value>1)throw new RangeError('Invalid slab order or rate');prev=limit;rate=value;}
 }
 if(!(r.old.slabs[0][0]<r.old.seniorSlabs[0][0]&&r.old.seniorSlabs[0][0]<r.old.superSeniorSlabs[0][0]))throw new RangeError('Invalid old-regime age bands');
 if(r.surcharge.thresholds.length!==r.surcharge.rates.length||r.surcharge.thresholds.some((n,i)=>!Number.isFinite(n)||n<=0||i>0&&n<=r.surcharge.thresholds[i-1]))throw new RangeError('Invalid surcharge thresholds');
 if(r.surcharge.rates.some((n,i)=>!Number.isFinite(n)||n<0||n>1||i>0&&n<r.surcharge.rates[i-1])||r.surcharge.cappedMax>r.surcharge.newMax||r.surcharge.newMax>r.surcharge.rates.at(-1))throw new RangeError('Invalid surcharge rates');
 if(!(r.roundingUnit>0&&Number.isInteger(r.roundingUnit)))throw new RangeError('Invalid rounding unit');
 if(!r.sourceReview.statute||!r.sourceReview.status)throw new RangeError('Missing statutory source/review status');
 return r;
}
for(const [key,r] of Object.entries(registry))validateRules(r,key);
export function availableTaxYears(){return Object.keys(registry).sort();}
export function getTaxRules(year=DEFAULT_YEAR){
 if(typeof year!=='string'||!Object.hasOwn(registry,year))throw new RangeError('Unsupported tax year: '+String(year)+'. Available TY: '+availableTaxYears().join(', '));
 return registry[year];
}

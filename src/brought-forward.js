import { allocateLoss } from './current-losses.js';
// Only already verified eligible balances (including expiry, timely filing and
// regime-specific disallowances) may be provided. No unabsorbed depreciation.
export function applyBroughtForwardLosses(params, balances = {}) {
  const keys=['house','business','shortCapital','longCapital'];
  for(const key of keys) {
    const n=balances[key]??0;
    if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>Number.MAX_SAFE_INTEGER) throw new RangeError('Invalid brought-forward '+key+' balance.');
  }
  if(keys.some(k=>(balances[k]??0)>0)&&balances.eligible!==true) throw new RangeError('Verify brought-forward loss eligibility, expiry, and regime-specific restrictions.');
  const out={...params,cgInputs:{...params.cgInputs}};
  const remaining={};
  for(const [key,field] of [['house','hpIncome'],['business','pgbpIncome']]){
    const amount=balances[key]??0;
    const used=Math.min(amount,Math.max(0,out[field]));
    out[field]-=used;
    remaining[key]=amount-used;
  }
  const buckets={otherStcg:out.otherStcg,...out.cgInputs};
  const long=['ltcg198','ltcg197Other','ltcg197PropUnindexed'];
  const short=['otherStcg','stcg196'];
  remaining.longCapital=allocateLoss(buckets,long,balances.longCapital??0,'Brought-forward long-term capital loss').carryForward;
  remaining.shortCapital=allocateLoss(buckets,[...short,...long],balances.shortCapital??0,'Brought-forward short-term capital loss').carryForward;
  out.otherStcg=buckets.otherStcg;
  for(const k of [...long,'stcg196'])out.cgInputs[k]=buckets[k];
  const used=Object.fromEntries(keys.map(k=>[k,(balances[k]??0)-remaining[k]]));
  return {params:out,remaining,used};
}

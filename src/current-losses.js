// Current-year loss set-off, Income-tax Act 2025 ss.108-112.
// Inputs are net category results; speculation, specified business, brought-forward
// losses, and indexed-property comparisons with loss allocation require separate review.
const shortKeys = ['otherStcg','stcg196'];
const longKeys = ['ltcg198','ltcg197Other','ltcg197PropUnindexed'];
export function allocateLoss(buckets, keys, loss, label) {
  const eligible = keys.filter(k => buckets[k] > 0);
  const available = eligible.reduce((s,k)=>s+buckets[k],0);
  const used = Math.min(available,loss);
  if (used > 0 && eligible.includes('ltcg197PropUnindexed')) throw new RangeError(label + ': indexed property allocation requires separate verification.');
  if (used > 0 && used < available && eligible.length > 1) throw new RangeError(label + ': multiple eligible income buckets require verified allocation.');
  let remaining = used;
  for (const k of eligible) {
    const take = Math.min(buckets[k],remaining);
    buckets[k] -= take; remaining -= take;
  }
  return {used,carryForward:loss-used};
}
export function netCapitalLosses(input) {
  const keys = [...shortKeys,...longKeys];
  const buckets = Object.fromEntries(keys.map(k=>[k,Math.max(0,input[k] ?? 0)]));
  const longLoss = longKeys.reduce((s,k)=>s+Math.max(0,-(input[k]??0)),0);
  const shortLoss = shortKeys.reduce((s,k)=>s+Math.max(0,-(input[k]??0)),0);
  const lt = allocateLoss(buckets,longKeys,longLoss,'Long-term capital loss');
  const st = allocateLoss(buckets,keys,shortLoss,'Short-term capital loss');
  return {buckets,shortLoss,longLoss,shortSetOff:st.used,longSetOff:lt.used,shortCarryForward:st.carryForward,longCarryForward:lt.carryForward};
}
export function netOrdinaryBusinessLoss({profit,hpIncome,normalOsIncome,dividendIncome,otherStcg,cgInputs}) {
  const buckets = {hpIncome,normalOsIncome,dividendIncome,otherStcg,...cgInputs};
  if (profit >= 0) return {buckets,profit,carryForward:0,setOff:0};
  if (hpIncome < 0) throw new RangeError('Concurrent house property and business losses require verified ordering.');
  if (dividendIncome > 0) throw new RangeError('Business loss with dividend income requires verified allocation.');
  const loss = -profit;
  const result = allocateLoss(buckets,['hpIncome','normalOsIncome','otherStcg','stcg196','ltcg198','ltcg197Other','ltcg197PropUnindexed'],loss,'Ordinary business loss');
  return {buckets,profit:0,carryForward:result.carryForward,setOff:result.used};
}

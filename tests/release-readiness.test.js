import test from 'node:test';
import assert from 'node:assert/strict';
import {runTaxComparison} from '../src/engine.js';
const calc = input => runTaxComparison({age:30,residentialStatus:'resident',...input});
const salary={enabled:true,gross:1500000};
const hp=(extra={})=>({enabled:true,type:'multiple',multipleVerified:true,selfOccupiedCount:2,selfEligibleInterest:200000,netAnnualRent:600000,interest:100000,...extra});
test('multiple property: intra-head adjustment precedes inter-head set-off',()=>{
 const r=calc({salary,houseProperty:hp()});
 assert.equal(r.hpResult.oldHpIncome,120000);assert.equal(r.hpResult.newHpIncome,320000);
 assert.equal(r.old.totalIncome,1570000);assert.equal(r.new.totalIncome,1745000);
 assert.equal(r.old.finalTax,294840);assert.equal(r.new.finalTax,154960);
});
test('multiple property: aggregate old loss restricted to 2 lakh',()=>{
 const r=calc({salary,houseProperty:hp({netAnnualRent:100000,interest:200000})});
 assert.equal(r.hpResult.oldHpIncome,-200000);assert.equal(r.hpResult.oldHpLossCarryForward,130000);
 assert.equal(r.hpResult.newHpIncome,0);assert.equal(r.hpResult.newHpLossDisallowed,130000);
 assert.equal(r.old.finalTax,195000);assert.equal(r.new.finalTax,97500);
});
test('multiple property: no ordinary income to absorb old loss',()=>{
 const r=calc({houseProperty:hp({netAnnualRent:0,interest:300000})});
 assert.equal(r.hpResult.oldHpLossSetOff,0);assert.equal(r.hpResult.oldHpLossCarryForward,500000);
 assert.equal(r.hpResult.newHpLossDisallowed,300000);
});
test('multiple property: prior eligible losses reduce positive house head',()=>{
 const r=calc({salary,houseProperty:hp(),broughtForward:{old:{eligible:true,house:150000},new:{eligible:true,house:150000}}});
 assert.equal(r.old.headBreakdown.houseProperty,0);assert.equal(r.new.headBreakdown.houseProperty,170000);
 assert.equal(r.broughtForward.old.remaining.house,30000);
});
for(const extra of [{multipleVerified:false},{selfOccupiedCount:3},{selfOccupiedCount:0},{selfEligibleInterest:200001},{selfEligibleInterest:-1},{selfOccupiedCount:1.5}]){
 test('reject invalid aggregate property data '+JSON.stringify(extra),()=>assert.throws(()=>calc({salary,houseProperty:hp(extra)})));
}
for(const [gross,oldTax,newTax] of [[5000000,1560000,1560000],[5000010,1560010,1560010],[6000000,2059200,2059200],[10000000,3432000,3432000],[10000010,3432010,3432010],[20000000,7176000,7176000],[20000010,7176010,7176010],[50000000,19500000,19500000],[50000010,19500010,19500000]]){
 test('standalone verified Section 194 income '+gross,()=>{
  const r=calc({otherSources:{enabled:true,vdaTaxableGain:gross,specialIncomeVerified:true}});
  assert.equal(r.old.finalTax,oldTax);assert.equal(r.new.finalTax,newTax);
 });
}
test('mixed Section 194 surcharge remains explicitly guarded',()=>assert.throws(()=>calc({otherSources:{enabled:true,other:1000000,vdaTaxableGain:5000000,specialIncomeVerified:true}}),/Mixed Section 194/));
for(const input of [{salary:{enabled:true,gross:true}},{salary:{enabled:true,gross:[]}},{salary:{enabled:true,gross:null}},{salary:{enabled:true,gross:{}}},{salary:{enabled:'true',gross:1500000}},{deductions:{sec123:true}},{otherSources:{enabled:true,other:false}},{salary:{enabled:true,employerType:'invalid'}},{deductions:{parentsSenior:'false'}},{capitalGains:{enabled:true,stcg196:{}}}]){
 test('reject malformed API input '+JSON.stringify(input),()=>assert.throws(()=>calc(input)));
}
// Independent piecewise formula: no imports of production rate tables, rounding or relief functions.
function reference(gross,regime,resident,age,isSalary){
 const round=n=>Math.floor((Math.floor(n)+5)/10)*10;
 const x=round(Math.max(0,gross-(isSalary?(regime==='new'?75000:50000):0)));
 const pos=v=>Math.max(0,v);
 const ex=resident&&age>=80?500000:resident&&age>=60?300000:250000;
 const base=v=>regime==='new'?.05*pos(v-400000)+.05*pos(v-800000)+.05*pos(v-1200000)+.05*pos(v-1600000)+.05*pos(v-2000000)+.05*pos(v-2400000):.05*pos(v-ex)+.15*pos(v-500000)+.10*pos(v-1000000);
 let tax=base(x);
 if(resident){if(regime==='old'&&x<=500000)tax-=Math.min(tax,12500);if(regime==='new')tax-=x<=1200000?Math.min(tax,60000):Math.max(0,tax-(x-1200000));}
 const tiers=regime==='new'?[[5000000,.1],[10000000,.15],[20000000,.25]]:[[5000000,.1],[10000000,.15],[20000000,.25],[50000000,.37]];
 for(let i=tiers.length-1;i>=0;i--){const [t,r]=tiers[i];if(x>t){tax=Math.min(tax*(1+r),base(t)*(1+(i?tiers[i-1][1]:0))+(x-t));break;}}
 return round(tax*1.04);
}
test('independent ordinary-income boundary matrix: 5760 tax comparisons',()=>{
 const values=[0,100,123456,555555,1234567,39999999,...[250000,300000,400000,500000,800000,1000000,1200000,1600000,2000000,2400000,5000000,10000000,20000000,50000000].flatMap(v=>[-10,-5,-1,0,1,4,5,10,100,10000,100000].map(d=>v+d))];
 let count=0;
 for(const age of [30,60,80])for(const residentialStatus of ['resident','rnor','non-resident'])for(const isSalary of [false,true])for(const gross of values){
  const r=calc({age,residentialStatus,...(isSalary?{salary:{enabled:true,gross}}:{otherSources:{enabled:true,other:gross}})});
  for(const regime of ['old','new']){count++;assert.equal(r[regime].finalTax,reference(gross,regime,residentialStatus!=='non-resident',age,isSalary),JSON.stringify({gross,age,residentialStatus,isSalary,regime}));}
 }
 assert.equal(count,5760);
});

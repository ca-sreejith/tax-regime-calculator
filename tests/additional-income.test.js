import test from 'node:test';
import assert from 'node:assert/strict';
import {runTaxComparison} from '../src/engine.js';
import {computeDirectCapitalGains,computePropertyDetails,computeRegularBusiness,computeSimpleDepreciation,computeOtherSourceDetails} from '../src/transaction-computation.js';
const calc=x=>runTaxComparison({age:30,residentialStatus:'resident',...x});
const sale={kind:'landBuilding',verified:true,acquired:'2024-08-01',sold:'2026-08-02',consideration:6000000,cost:4000000,transferExpense:100000,exemptionVerified:true};
const books={kind:'business',verified:true,nonAuditVerified:true,turnover:4000000,allReceipts:4000000,allPayments:3000000,cashReceipts:100000,cashPayments:100000,expenses:3000000};
const block={verified:true,rate:15,opening:1000000,full:200000,half:400000};
test('rent arrears and recovered rent have 30% deduction without current ownership',()=>{
 const r=calc({houseProperty:{enabled:true,type:'detailed',properties:[{type:'recovery',verified:true,recoveredRent:100000}]}});
 assert.equal(r.hpResult.oldHpIncome,70000);assert.equal(r.hpResult.newHpIncome,70000);
});
test('section 82 caps exemption at eligible investment or gain',()=>{
 const r=computeDirectCapitalGains([{...sale,residentialHouse:true,house82:1000000}]);assert.equal(r.rows[0].exemption,1000000);assert.equal(r.buckets.ltcg197Other,900000);
 assert.equal(computeDirectCapitalGains([{...sale,residentialHouse:true,house82:3000000}]).buckets.ltcg197Other,0);
});
test('section 85 verified qualifying bonds and six-month deadline',()=>{
 assert.equal(computeDirectCapitalGains([{...sale,bonds85:500000,bondDate:'2027-02-02'}]).buckets.ltcg197Other,1400000);
 assert.throws(()=>computeDirectCapitalGains([{...sale,bonds85:500000,bondDate:'2027-02-03'}]));
 assert.throws(()=>computeDirectCapitalGains([{...sale,bonds85:500000,bondDate:'2027-02-02',previous85:4600000}]));
});
test('section 85 aggregate limit across transactions',()=>assert.throws(()=>computeDirectCapitalGains([{...sale,bonds85:3000000,bondDate:'2027-02-02'},{...sale,bonds85:3000000,bondDate:'2027-02-02'}])));
test('section 86 proportional exemption uses net consideration',()=>{
 const t={...sale,kind:'ordinary24',house86:2950000};const r=computeDirectCapitalGains([t]);assert.equal(r.rows[0].exemption,950000);assert.equal(r.buckets.ltcg197Other,950000);
});
test('unverified, ineligible or overlapping exemptions rejected',()=>{
 for(const t of [{...sale,house82:100000},{...sale,residentialHouse:true,house82:100000,exemptionVerified:false},{...sale,residentialHouse:true,house82:100000,bonds85:100000},{...sale,residentialHouse:true,house86:100000}])assert.throws(()=>computeDirectCapitalGains([t]));
});
test('ordinary WDV depreciation restricts new short-use assets to half rate',()=>{
 assert.equal(computeSimpleDepreciation([block]),210000);assert.equal(computeSimpleDepreciation([block,block]),420000);
 assert.throws(()=>computeSimpleDepreciation([{...block,disposals:1}]));assert.throws(()=>computeSimpleDepreciation([{...block,verified:false}]));
});
test('books reconcile depreciation and personal/income tax addbacks',()=>{
 const r=computeRegularBusiness({...books,bookDepreciation:200000,personalExpense:50000,incomeTaxExpense:20000,depreciationVerified:true,depreciationBlocksOld:[block],depreciationBlocksNew:[{...block,opening:0}]});
 assert.equal(r.old,1060000);assert.equal(r.new,1210000);
});
test('money gifts threshold is cliff, not deduction',()=>{
 assert.equal(computeOtherSourceDetails({nonExemptMoneyGifts:50000,otherDetailsVerified:true}).taxableMoneyGifts,0);
 assert.equal(computeOtherSourceDetails({nonExemptMoneyGifts:50001,otherDetailsVerified:true}).taxableMoneyGifts,50001);
 assert.throws(()=>computeOtherSourceDetails({nonExemptMoneyGifts:50001}));
});
test('other-source gift and compensation integration',()=>{
 const r=calc({otherSources:{enabled:true,other:1000000,nonExemptMoneyGifts:60000,verifiedPropertyGiftIncome:100000,enhancedCompInterest:200000,otherDetailsVerified:true}});
 assert.equal(r.old.totalIncome,1260000);assert.equal(r.new.totalIncome,1260000);assert.equal(r.otherSourcesBreakdown.taxableCompInterest,100000);
});

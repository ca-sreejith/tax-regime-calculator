import test from 'node:test';
import assert from 'node:assert/strict';
import {runTaxComparison} from '../src/engine.js';
import {computePresumptiveProfit} from '../src/presumptive.js';
import {roundSec516} from '../src/rounding.js';
import {getStatutoryAge,computeProgressiveTax,getNewRegimeSlabs,getOldRegimeSlabs} from '../src/tax-slabs.js';
import {getTaxRules} from '../src/rules/ty-2026-27.js';
import {computeHraExemption} from '../src/hra.js';
const calc = input => runTaxComparison({age:30,residentialStatus:'resident',...input});
const income = (other,extra={}) => ({otherSources:{enabled:true,other},...extra});
const salary = (gross,extra={}) => ({salary:{enabled:true,gross,...extra}});
const gain = (k,v,extra={}) => ({capitalGains:{enabled:true,[k]:v,...extra}});
const tax = (input,regime) => calc(input)[regime].finalTax;
const p = (extra={})=>({mode:'44ad',eligible:true,actualProfit:0,turnover:10000000,qualifyingDigital:10000000,cashReceipts:0,...extra});
const cases = [
 ['new salary 12.75L',()=>assert.equal(tax(salary(1275000),'new'),0)],
 ['new salary 13L',()=>assert.equal(tax(salary(1300000),'new'),26000)],
 ['new salary 15L',()=>assert.equal(tax(salary(1500000),'new'),97500)],
 ['old salary 15L with HRA',()=>assert.equal(tax(salary(1500000,{oldRegimeExemption:180000}),'old'),201240)],
 ['ordinary new income at rebate threshold',()=>assert.equal(tax(income(1200000),'new'),0)],
 ['ordinary new income 10 above threshold',()=>assert.equal(tax(income(1200010),'new'),10)],
 ['old rebate threshold',()=>assert.equal(tax(income(500000),'old'),0)],
 ['old rebate threshold +10',()=>assert.equal(tax(income(500010),'old'),13000)],
 ['nonresident new no rebate',()=>assert.equal(tax(income(800000,{residentialStatus:'non-resident'}),'new'),20800)],
 ['nonresident old no rebate',()=>assert.equal(tax(income(400000,{residentialStatus:'non-resident'}),'old'),7800)],
 ['old senior basic exemption',()=>assert.equal(getOldRegimeSlabs(60,true)[0].limit,300000)],
 ['old super senior basic exemption',()=>assert.equal(getOldRegimeSlabs(80,true)[0].limit,500000)],
 ['nonresident senior basic exemption',()=>assert.equal(getOldRegimeSlabs(80,false)[0].limit,250000)],
 ['new slab tax at 24L',()=>assert.equal(computeProgressiveTax(2400000,getNewRegimeSlabs()).tax,300000)],
 ['resident only STCG 2L',()=>assert.equal(tax(gain('stcg196',200000),'new'),0)],
 ['nonresident STCG 2L',()=>assert.equal(tax({...gain('stcg196',200000),residentialStatus:'non-resident'},'new'),41600)],
 ['resident only equity LTCG 3L',()=>assert.equal(tax(gain('ltcg198',300000),'new'),0)],
 ['equity threshold fully used',()=>assert.equal(tax({...income(1200000),...gain('ltcg198',125000)},'new'),62400)],
 ['mixed rebate marginal relief',()=>assert.equal(tax({...income(1200000),...gain('stcg196',10000)},'new'),10400)],
 ['blank property indexation',()=>assert.equal(calc({...salary(1300000),...gain('ltcg197PropUnindexed',1000000)}).new.cgResult.tax197Prop,125000)],
 ['verified property indexation',()=>assert.equal(calc({...salary(1300000),...gain('ltcg197PropUnindexed',1000000,{ltcg197PropIndexed:400000})}).new.cgResult.tax197Prop,80000)],
 ['HP loss against STCG old',()=>assert.equal(tax({...gain('stcg196',800000),houseProperty:{enabled:true,type:'self',interest:200000}},'old'),72800)],
 ['HP loss actual absorption',()=>assert.equal(calc({...income(50000),houseProperty:{enabled:true,type:'letout',interest:300000}}).hpResult.oldHpLossCarryForward,250000)],
 ['HP loss new regime blocked',()=>assert.equal(calc({houseProperty:{enabled:true,type:'letout',interest:300000}}).hpResult.newHpLossCarryForward,0)],
 ['business loss cannot reduce salary',()=>{const r=calc({...salary(1500000),pgbp:{enabled:true,netProfit:-200000}});assert.equal(r.old.totalIncome,1450000);assert.equal(r.businessLosses.oldCarryForward,200000)}],
 ['business loss against other income',()=>assert.equal(calc({...income(50000),pgbp:{enabled:true,netProfit:-200000}}).businessLosses.oldCarryForward,150000)],
 ['STCL offsets LTCG',()=>assert.equal(calc(gain('stcg196',-200000,{ltcg198:800000})).new.totalIncome,600000)],
 ['LTCL cannot offset STCG',()=>assert.equal(calc(gain('ltcg198',-200000,{stcg196:800000})).capitalLosses.longCarryForward,200000)],
 ['family pension caps',()=>{const a=calc({otherSources:{enabled:true,familyPension:300000}}).otherSourcesBreakdown;assert.deepEqual([a.familyPensionDedOld,a.familyPensionDedNew],[15000,25000])}],
 ['private employer NPS cap',()=>{const r=calc(salary(1500000,{npsEligibleSalary:1000000,employerNps:140000}));assert.deepEqual([r.deductions.totalOldRaw,r.deductions.totalNewRaw],[100000,140000])}],
 ['80C cap',()=>assert.equal(calc({...salary(1500000),deductions:{sec123:200000}}).deductions.totalOldRaw,150000)],
 ['resident senior deposit interest cap',()=>assert.equal(calc({age:65,otherSources:{enabled:true,savingsInterest:15000,fdInterest:60000}}).deductions.totalOldRaw,50000)],
 ['ordinary savings cap',()=>assert.equal(calc({otherSources:{enabled:true,savingsInterest:15000,fdInterest:60000}}).deductions.totalOldRaw,10000)],
 ['44AD higher actual profit',()=>assert.equal(computePresumptiveProfit(p({actualProfit:1200000}),true),1200000)],
 ['44AD maximum qualifying turnover',()=>assert.equal(computePresumptiveProfit(p({turnover:30000000,qualifyingDigital:28500000,cashReceipts:1500000}),true),1830000)],
 ['44AD above maximum turnover',()=>assert.throws(()=>computePresumptiveProfit(p({turnover:30000001}),true))],
 ['44AD 5% cash boundary exceeded',()=>assert.throws(()=>computePresumptiveProfit(p({turnover:30000000,qualifyingDigital:28000000,cashReceipts:1500001}),true))],
 ['44AD nonresident rejected',()=>assert.throws(()=>computePresumptiveProfit(p(),false))],
 ['44ADA maximum qualifying receipts',()=>assert.equal(computePresumptiveProfit({mode:'44ada',eligible:true,actualProfit:0,turnover:7500000,cashReceipts:375000},true),3750000)],
 ['44AE vehicle minimum',()=>assert.equal(computePresumptiveProfit({mode:'44ae',eligible:true,actualProfit:0,maxVehicles:2,lightVehicleMonths:12,heavyVehicleTonMonths:144},true),234000)],
 ['NRI STCG marginal relief',()=>assert.equal(tax({...gain('stcg196',5010000),residentialStatus:'non-resident'},'new'),1050400)],
 ['new ordinary 50L surcharge boundary',()=>assert.equal(tax(income(5000000),'new'),1123200)],
 ['round 4.99 down',()=>assert.equal(roundSec516(1004.99),1000)],
 ['round 5 up',()=>assert.equal(roundSec516(1005),1010)],
 ['invalid rounding rejected',()=>assert.throws(()=>roundSec516(NaN))],
 ['April 1 senior',()=>assert.equal(getStatutoryAge('1967-04-01'),60)],
 ['April 2 not senior',()=>assert.equal(getStatutoryAge('1967-04-02'),59)],
 ['unsupported future tax year rejected',()=>assert.throws(()=>calc({taxYear:'2027-28'}))],
 ['year configuration immutable',()=>assert.ok(Object.isFrozen(getTaxRules().new.slabs))],
 ['negative salary rejected',()=>assert.throws(()=>calc(salary(-1)))],
 ['nonresident dividend rejected',()=>assert.throws(()=>calc({residentialStatus:'non-resident',otherSources:{enabled:true,dividend:100000}}))]
  ,['brought-forward business loss only against business',()=>{const r=calc({...salary(1500000),pgbp:{enabled:true,netProfit:100000},broughtForward:{old:{business:200000,eligible:true},new:{business:200000,eligible:true}}});assert.equal(r.old.totalIncome,1450000);assert.equal(r.broughtForward.old.remaining.business,100000)}]
  ,['brought-forward house loss only against house income',()=>{const r=calc({...salary(1500000),houseProperty:{enabled:true,type:'letout',netAnnualRent:200000,interest:40000},broughtForward:{old:{house:150000,eligible:true},new:{house:150000,eligible:true}}});assert.equal(r.old.totalIncome,1450000);assert.equal(r.broughtForward.old.remaining.house,50000)}]
  ,['brought-forward LTCL cannot reduce STCG',()=>{const r=calc({...gain('stcg196',800000),broughtForward:{old:{longCapital:200000,eligible:true},new:{longCapital:200000,eligible:true}}});assert.equal(r.old.totalIncome,800000);assert.equal(r.broughtForward.old.remaining.longCapital,200000)}]
  ,['brought-forward STCL can reduce LTCG',()=>{const r=calc({...gain('ltcg198',800000),broughtForward:{old:{shortCapital:200000,eligible:true},new:{shortCapital:200000,eligible:true}}});assert.equal(r.new.totalIncome,600000)}]
  ,['unconfirmed brought-forward losses rejected',()=>assert.throws(()=>calc({broughtForward:{old:{house:10000}}}))]
  ,['unsupported scenario rejected',()=>assert.throws(()=>calc({unsupportedScenario:true}))]
  ,['string numeric input rejected',()=>assert.throws(()=>calc(salary('1500000')))]
  ,['head reconciliation across ordinary business loss',()=>{const r=calc({...salary(1500000),otherSources:{enabled:true,other:50000},pgbp:{enabled:true,netProfit:-200000}});assert.equal(Object.values(r.old.headBreakdown).reduce((a,b)=>a+b,0),r.old.grossTotalIncome)}]
  ,['head reconciliation across property and special gains',()=>{const r=calc({...gain('stcg196',800000),houseProperty:{enabled:true,type:'self',interest:200000}});assert.equal(Object.values(r.old.headBreakdown).reduce((a,b)=>a+b,0),r.old.grossTotalIncome)}]
  ,['HRA Bengaluru 50 percent city',()=>assert.equal(computeHraExemption([{salary:600000,hra:350000,rent:420000,city:'bengaluru',eligible:true}]),300000)]
  ,['HRA other city 40 percent',()=>assert.equal(computeHraExemption([{salary:600000,hra:350000,rent:420000,city:'other',eligible:true}]),240000)]
  ,['HRA rent minus 10 percent binding',()=>assert.equal(computeHraExemption([{salary:600000,hra:350000,rent:240000,city:'pune',eligible:true}]),180000)]
  ,['HRA no exemption when rent below 10 percent',()=>assert.equal(computeHraExemption([{salary:600000,hra:350000,rent:50000,city:'delhi',eligible:true}]),0)]
  ,['HRA integrated in salary',()=>assert.equal(tax(salary(1500000,{hraPeriods:[{salary:600000,hra:350000,rent:240000,city:'pune',eligible:true}]}),'old'),201240)]
  ,['HRA eligibility confirmation required',()=>assert.throws(()=>computeHraExemption([{salary:600000,hra:350000,rent:240000,city:'pune'}]))]
  ,['health preventive shared cap',()=>assert.equal(calc({...salary(1500000),deductions:{sec126SelfPreventive:4000,sec126ParentsPreventive:4000}}).deductions.totalOldRaw,5000)]
  ,['health preventive within individual group limits',()=>assert.equal(calc({...salary(1500000),deductions:{sec126Self:25000,sec126SelfPreventive:4000,sec126ParentsPreventive:3000}}).deductions.totalOldRaw,28000)]
  ,['uninsured senior parent expenses',()=>assert.equal(calc({...salary(1500000),deductions:{parentsSenior:true,parentsUninsuredVerified:true,sec126ParentsMedExp:65000}}).deductions.totalOldRaw,50000)]
  ,['unverified uninsured medical expenses rejected',()=>assert.throws(()=>calc({...salary(1500000),deductions:{parentsSenior:true,sec126ParentsMedExp:10000}}))]
  ,['Agniveer requires verified salary inclusion',()=>assert.throws(()=>calc({...salary(1500000),deductions:{sec125_2:10000}}))]
  ,['Agniveer eligible in both regimes',()=>{const r=calc({...salary(1500000),deductions:{sec125_2:10000,agniveerVerified:true}});assert.deepEqual([r.deductions.totalOldRaw,r.deductions.totalNewRaw],[10000,10000])}]
  ,['Section 194 VDA 30 percent with new rebate restricted',()=>assert.equal(tax({otherSources:{enabled:true,vdaTaxableGain:100000,specialIncomeVerified:true}},'new'),31200)]
  ,['Section 194 old rebate for ordinary eligible resident',()=>assert.equal(tax({otherSources:{enabled:true,lotteryWinnings:100000,specialIncomeVerified:true}},'old'),18200)]
  ,['Section 194 new regime mixed normal income below rebate threshold',()=>assert.equal(tax({otherSources:{enabled:true,other:800000,onlineGamingNetWinnings:100000,specialIncomeVerified:true}},'new'),31200)]
  ,['Section 194 income not offset by Chapter VIII deductions',()=>assert.equal(tax({otherSources:{enabled:true,vdaTaxableGain:100000,specialIncomeVerified:true},deductions:{sec123:150000}},'new'),31200)]
  ,['Section 194 unverified inputs rejected',()=>assert.throws(()=>calc({otherSources:{enabled:true,vdaTaxableGain:100000}}))]
  ,['Section 194 with property guard',()=>assert.throws(()=>calc({otherSources:{enabled:true,vdaTaxableGain:100000,specialIncomeVerified:true},houseProperty:{enabled:true,type:'self',interest:100000}}))]
  ,['surcharge old 50L',()=>assert.equal(tax(income(5000000),'old'),1365000)]
  ,['surcharge old 50L plus ten',()=>assert.equal(tax(income(5000010),'old'),1365010)]
  ,['surcharge new 50L plus ten',()=>assert.equal(tax(income(5000010),'new'),1123210)]
  ,['surcharge old 1Cr',()=>assert.equal(tax(income(10000000),'old'),3217500)]
  ,['surcharge old 1Cr plus ten',()=>assert.equal(tax(income(10000010),'old'),3217510)]
  ,['surcharge new 1Cr',()=>assert.equal(tax(income(10000000),'new'),2951520)]
  ,['surcharge new 1Cr plus ten',()=>assert.equal(tax(income(10000010),'new'),2951530)]
  ,['surcharge old 2Cr',()=>assert.equal(tax(income(20000000),'old'),6951750)]
  ,['surcharge old 2Cr plus ten',()=>assert.equal(tax(income(20000010),'old'),6951760)]
  ,['surcharge new 2Cr',()=>assert.equal(tax(income(20000000),'new'),6673680)]
  ,['surcharge new 2Cr plus ten',()=>assert.equal(tax(income(20000010),'new'),6673690)]
  ,['surcharge old 5Cr',()=>assert.equal(tax(income(50000000),'old'),19256250)]
  ,['surcharge old 5Cr plus ten',()=>assert.equal(tax(income(50000010),'old'),19256260)]
  ,['surcharge new 5Cr',()=>assert.equal(tax(income(50000000),'new'),18954000)]
  ,['surcharge new 5Cr plus ten (no rate jump)',()=>assert.equal(tax(income(50000010),'new'),18954000)]
  ,['mixed surcharge above 2Cr with capped income old',()=>assert.equal(tax({...income(15000000),...gain('stcg196',10000000)},'old'),7549750)]
  ,['mixed surcharge above 2Cr with capped income new',()=>assert.equal(tax({...income(15000000),...gain('stcg196',10000000)},'new'),7271680)]
  ,['mixed surcharge near threshold is rejected',()=>assert.throws(()=>calc({...income(4000000),...gain('stcg196',1010000)}))]
  ,['deposit-interest set-off needs allocation',()=>assert.throws(()=>calc({salary:{enabled:true,gross:1500000},pgbp:{enabled:true,mode:'normal',netProfit:-10000},otherSources:{enabled:true,savingsInterest:10000}}),/Deposit-interest/)]
  ,['enhanced mixed surcharge near ordinary-income threshold guarded',()=>assert.throws(()=>calc({...income(20000010),...gain('stcg196',20000000)}),/Mixed-income surcharge/)]
];
for (const [name,fn] of cases) test(name,fn);

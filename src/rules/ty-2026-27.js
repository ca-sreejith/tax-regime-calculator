// TY 2026-27 (Income-tax Act, 2025), not AY 2026-27 under the 1961 Act.
// Configuration snapshot; full statutory reconciliation remains pending. See docs/rules-architecture.md.
const freeze = v => {if (v && typeof v === 'object') {Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
export const TY2026 = freeze({
  id:'2026-27',yearType:'TY',act:2025,start:'2026-04-01',end:'2027-03-31',
  sourceReview:{status:'partial',checkedOn:'2026-12-11',statute:'https://www.incometaxindia.gov.in/income-tax-act-202511',officialEstimator:'https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/income-and-tax-estimator-um'},
  sections:{salaryDeduction:'19',houseAnnualValue:'21',houseDeduction:'22',rentRecovery:'23',presumptive:'58',audit:'63',capitalComputation:'72',houseReinvestment:'82',bondReinvestment:'85',otherAssetReinvestment:'86',otherSources:'92',otherDeductions:'93',investment:'123',rebate:'156',specialIncome:'194',shortEquity:'196',longOther:'197',longEquity:'198',newRegime:'202',return:'263',rounding:'516'},
  property:{maxSelfOccupied:2,preConstructionInstalments:5},
  capitalTransactions:{listedMonths:12,ordinaryMonths:24,propertyCutoff:'2024-07-23',equityCostCutoff:'2018-02-01',houseInvestmentCap:100000000,bondInvestmentCap:5000000,bondMonths:6},
  audit:{professionLimit:5000000,businessLimit:10000000,businessEnhancedLimit:100000000,cashFraction:.05},
  business:{ordinaryDepreciationMaxRate:40,shortUseFraction:.5},
  otherSources:{moneyGiftThreshold:50000,compensationInterestDeduction:.5},
  roundingUnit:10,
  old:{standardDeduction:50000,rebateIncome:500000,rebateMax:12500,slabs:[[250000,0],[500000,.05],[1000000,.20],[Infinity,.30]],seniorSlabs:[[300000,0],[500000,.05],[1000000,.20],[Infinity,.30]],superSeniorSlabs:[[500000,0],[1000000,.20],[Infinity,.30]]},
  new:{standardDeduction:75000,rebateIncome:1200000,rebateMax:60000,slabs:[[400000,0],[800000,.05],[1200000,.10],[1600000,.15],[2000000,.20],[2400000,.25],[Infinity,.30]]},
  cess:.04, specialIncomeRate:.30, familyPension:{old:15000,new:25000}, equityLtcgThreshold:125000,
  capitalRates:{stcg:.20,ltcg:.125,indexed:.20}, house:{standardDeduction:.30,interHeadLimit:200000,selfLimits:[30000,200000]},
  surcharge:{thresholds:[5000000,10000000,20000000,50000000],rates:[.10,.15,.25,.37],newMax:.25,cappedMax:.15},
  deductions:{investment:150000,selfNps:50000,health:25000,seniorHealth:50000,savingsInterest:10000,seniorInterest:50000},
  salary:{professionalTaxMax:2500,npsPrivateOld:.10,npsGovernmentOld:.14,npsNew:.14},
  hra:{rentSalaryFraction:.10,standardFraction:.40,higherFraction:.50,higherCities:['mumbai','kolkata','delhi','chennai','hyderabad','pune','ahmedabad','bengaluru']},
  presumptive:{businessLimit:20000000,businessEnhancedLimit:30000000,professionalLimit:5000000,professionalEnhancedLimit:7500000,cashFraction:.05,digitalRate:.06,otherRate:.08,professionalRate:.50,maxVehicles:10,lightMonthly:7500,heavyTonneMonthly:1000},
  preventiveHealthMax:5000,
  dueDates:{ordinary:'2027-07-31',business:'2027-08-31',audit:'2027-10-31',transferPricing:'2027-11-30'}
});

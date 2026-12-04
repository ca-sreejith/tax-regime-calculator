// Verified TY 2026-27 rules. Future tax years require explicit new modules and tests.
const freeze = v => {if (v && typeof v === 'object') {Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
export const TY2026 = freeze({
  id:'2026-27',start:'2026-04-01',end:'2027-03-31',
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
export function getTaxRules(year='2026-27') {
  if(year!==TY2026.id) throw new RangeError('Unsupported tax year: '+year);
  return TY2026;
}

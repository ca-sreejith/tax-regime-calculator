import { getTaxRules } from './rules/index.js';
// Schedule III (Table Sl. 11), Rule 279 of Income-tax Rules 2026.
// Each period must have consistent salary, rent, HRA and location.
// Salary is the eligible statutory salary (not gross pay).
export function computeHraExemption(periods=[],taxRules=getTaxRules()) {
  const higherHraCities=new Set(taxRules.hra.higherCities);
  if(!Array.isArray(periods))throw new TypeError('HRA periods must be an array.');
  return periods.reduce((sum,p)=>{
    for(const k of ['salary','hra','rent'])if(typeof p[k]!=='number'||!Number.isFinite(p[k])||p[k]<0)throw new RangeError('Invalid HRA '+k);
    if(typeof p.city!=='string'||!p.city.trim())throw new RangeError('Choose HRA accommodation city.');
    if((p.hra>0||p.rent>0)&&p.eligible!==true)throw new RangeError('Confirm actual rented occupation and HRA eligibility for the period.');
    const city=p.city.trim().toLowerCase();
    const fraction=higherHraCities.has(city)?taxRules.hra.higherFraction:taxRules.hra.standardFraction;
    return sum+Math.max(0,Math.min(p.hra,p.rent-taxRules.hra.rentSalaryFraction*p.salary,fraction*p.salary));
  },0);
}

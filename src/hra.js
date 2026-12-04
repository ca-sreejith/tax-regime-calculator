// Schedule III (Table Sl. 11), Rule 279 of Income-tax Rules 2026.
// Each period must have consistent salary, rent, HRA and location.
// Salary is the eligible statutory salary (not gross pay).
const higherHraCities=new Set(['mumbai','kolkata','delhi','chennai','hyderabad','pune','ahmedabad','bengaluru']);
export function computeHraExemption(periods=[]) {
  if(!Array.isArray(periods))throw new TypeError('HRA periods must be an array.');
  return periods.reduce((sum,p)=>{
    for(const k of ['salary','hra','rent'])if(typeof p[k]!=='number'||!Number.isFinite(p[k])||p[k]<0)throw new RangeError('Invalid HRA '+k);
    if(typeof p.city!=='string'||!p.city.trim())throw new RangeError('Choose HRA accommodation city.');
    if((p.hra>0||p.rent>0)&&p.eligible!==true)throw new RangeError('Confirm actual rented occupation and HRA eligibility for the period.');
    const city=p.city.trim().toLowerCase();
    const fraction=higherHraCities.has(city)?.5:.4;
    return sum+Math.max(0,Math.min(p.hra,p.rent-.1*p.salary,fraction*p.salary));
  },0);
}

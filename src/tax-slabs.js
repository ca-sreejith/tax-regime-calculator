export function getStatutoryAge(dobString, taxYearEndStr = '2027-03-31') {
  if (!dobString) return 30;
  const [y, m, d] = dobString.split('-').map(Number);
  const tyEnd = new Date(taxYearEndStr + 'T00:00:00');
  let age = tyEnd.getFullYear() - y;

  if (m === 4 && d === 1) {
    return Math.max(0, age);
  }
  const monthDiff = (tyEnd.getMonth() + 1) - m;
  if (monthDiff < 0 || (monthDiff === 0 && tyEnd.getDate() < d)) {
    age--;
  }
  return Math.max(0, age);
}

export function getOldRegimeSlabs(age, isResident) {
  if (isResident && age >= 80) {
    return [
      { limit: 500000, rate: 0 },
      { limit: 1000000, rate: 0.20 },
      { limit: Infinity, rate: 0.30 }
    ];
  }
  if (isResident && age >= 60) {
    return [
      { limit: 300000, rate: 0 },
      { limit: 500000, rate: 0.05 },
      { limit: 1000000, rate: 0.20 },
      { limit: Infinity, rate: 0.30 }
    ];
  }
  return [
    { limit: 250000, rate: 0 },
    { limit: 500000, rate: 0.05 },
    { limit: 1000000, rate: 0.20 },
    { limit: Infinity, rate: 0.30 }
  ];
}

export function getNewRegimeSlabs() {
  return [
    { limit: 400000, rate: 0 },
    { limit: 800000, rate: 0.05 },
    { limit: 1200000, rate: 0.10 },
    { limit: 1600000, rate: 0.15 },
    { limit: 2000000, rate: 0.20 },
    { limit: 2400000, rate: 0.25 },
    { limit: Infinity, rate: 0.30 }
  ];
}

export function computeProgressiveTax(taxableNormalIncome, slabs) {
  let tax = 0;
  let prev = 0;
  const breakdown = [];

  for (const slab of slabs) {
    if (taxableNormalIncome > prev) {
      const slice = Math.min(taxableNormalIncome, slab.limit) - prev;
      const slabTax = slice * slab.rate;
      tax += slabTax;
      breakdown.push({
        from: prev,
        to: slab.limit,
        rate: slab.rate,
        tax: slabTax
      });
      prev = slab.limit;
    }
  }
  return { tax, breakdown };
}

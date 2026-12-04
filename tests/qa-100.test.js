// TY 2026–27 independent expected-value QA suite (100 cases).
// Save in tests/qa-100.test.js and run: node --test tests/qa-100.test.js
// Assumptions: verified eligibility where stated; before tax credits/interest/fees.
// Expected amounts calculated separately; not read from the engine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { runTaxComparison } from '../src/engine.js';

const cases = [
  {
    "id": "TC-001",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 0",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 0
      }
    },
    "expected": {
      "old.finalTax": 0,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "tie",
      "comparison.netSavings": 0,
      "old.totalIncome": 0,
      "new.totalIncome": 0
    }
  },
  {
    "id": "TC-002",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 250,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 250000
      }
    },
    "expected": {
      "old.finalTax": 0,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "tie",
      "comparison.netSavings": 0,
      "old.totalIncome": 250000,
      "new.totalIncome": 250000
    }
  },
  {
    "id": "TC-003",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 400,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 400000
      }
    },
    "expected": {
      "old.finalTax": 0,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "tie",
      "comparison.netSavings": 0,
      "old.totalIncome": 400000,
      "new.totalIncome": 400000
    }
  },
  {
    "id": "TC-004",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 500,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 500000
      }
    },
    "expected": {
      "old.finalTax": 0,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "tie",
      "comparison.netSavings": 0,
      "old.totalIncome": 500000,
      "new.totalIncome": 500000
    }
  },
  {
    "id": "TC-005",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 500,010",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 500010
      }
    },
    "expected": {
      "old.finalTax": 13000,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 13000,
      "old.totalIncome": 500010,
      "new.totalIncome": 500010
    }
  },
  {
    "id": "TC-006",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 800,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 800000
      }
    },
    "expected": {
      "old.finalTax": 75400,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 75400,
      "old.totalIncome": 800000,
      "new.totalIncome": 800000
    }
  },
  {
    "id": "TC-007",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 1,000,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1000000
      }
    },
    "expected": {
      "old.finalTax": 117000,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 117000,
      "old.totalIncome": 1000000,
      "new.totalIncome": 1000000
    }
  },
  {
    "id": "TC-008",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 1,199,990",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1199990
      }
    },
    "expected": {
      "old.finalTax": 179400,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 179400,
      "old.totalIncome": 1199990,
      "new.totalIncome": 1199990
    }
  },
  {
    "id": "TC-009",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 1,200,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1200000
      }
    },
    "expected": {
      "old.finalTax": 179400,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 179400,
      "old.totalIncome": 1200000,
      "new.totalIncome": 1200000
    }
  },
  {
    "id": "TC-010",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 1,200,010",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1200010
      }
    },
    "expected": {
      "old.finalTax": 179400,
      "new.finalTax": 10,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 179390,
      "old.totalIncome": 1200010,
      "new.totalIncome": 1200010
    }
  },
  {
    "id": "TC-011",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 1,250,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1250000
      }
    },
    "expected": {
      "old.finalTax": 195000,
      "new.finalTax": 52000,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 143000,
      "old.totalIncome": 1250000,
      "new.totalIncome": 1250000
    }
  },
  {
    "id": "TC-012",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 1,270,580",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1270580
      }
    },
    "expected": {
      "old.finalTax": 201420,
      "new.finalTax": 73400,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 128020,
      "old.totalIncome": 1270580,
      "new.totalIncome": 1270580
    }
  },
  {
    "id": "TC-013",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 1,270,590",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1270590
      }
    },
    "expected": {
      "old.finalTax": 201420,
      "new.finalTax": 73410,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 128010,
      "old.totalIncome": 1270590,
      "new.totalIncome": 1270590
    }
  },
  {
    "id": "TC-014",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 1,600,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1600000
      }
    },
    "expected": {
      "old.finalTax": 304200,
      "new.finalTax": 124800,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 179400,
      "old.totalIncome": 1600000,
      "new.totalIncome": 1600000
    }
  },
  {
    "id": "TC-015",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 2,000,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 2000000
      }
    },
    "expected": {
      "old.finalTax": 429000,
      "new.finalTax": 208000,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 221000,
      "old.totalIncome": 2000000,
      "new.totalIncome": 2000000
    }
  },
  {
    "id": "TC-016",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 2,400,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 2400000
      }
    },
    "expected": {
      "old.finalTax": 553800,
      "new.finalTax": 312000,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 241800,
      "old.totalIncome": 2400000,
      "new.totalIncome": 2400000
    }
  },
  {
    "id": "TC-017",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 2,400,010",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 2400010
      }
    },
    "expected": {
      "old.finalTax": 553800,
      "new.finalTax": 312000,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 241800,
      "old.totalIncome": 2400010,
      "new.totalIncome": 2400010
    }
  },
  {
    "id": "TC-018",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 5,000,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 5000000
      }
    },
    "expected": {
      "old.finalTax": 1365000,
      "new.finalTax": 1123200,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 241800,
      "old.totalIncome": 5000000,
      "new.totalIncome": 5000000
    }
  },
  {
    "id": "TC-019",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 5,000,010",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 5000010
      }
    },
    "expected": {
      "old.finalTax": 1365010,
      "new.finalTax": 1123210,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 241800,
      "old.totalIncome": 5000010,
      "new.totalIncome": 5000010
    }
  },
  {
    "id": "TC-020",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 10,000,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 10000000
      }
    },
    "expected": {
      "old.finalTax": 3217500,
      "new.finalTax": 2951520,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 265980,
      "old.totalIncome": 10000000,
      "new.totalIncome": 10000000
    }
  },
  {
    "id": "TC-021",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 10,000,010",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 10000010
      }
    },
    "expected": {
      "old.finalTax": 3217510,
      "new.finalTax": 2951530,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 265980,
      "old.totalIncome": 10000010,
      "new.totalIncome": 10000010
    }
  },
  {
    "id": "TC-022",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 20,000,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 20000000
      }
    },
    "expected": {
      "old.finalTax": 6951750,
      "new.finalTax": 6673680,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 278070,
      "old.totalIncome": 20000000,
      "new.totalIncome": 20000000
    }
  },
  {
    "id": "TC-023",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 20,000,010",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 20000010
      }
    },
    "expected": {
      "old.finalTax": 6951760,
      "new.finalTax": 6673690,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 278070,
      "old.totalIncome": 20000010,
      "new.totalIncome": 20000010
    }
  },
  {
    "id": "TC-024",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 50,000,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 50000000
      }
    },
    "expected": {
      "old.finalTax": 19256250,
      "new.finalTax": 18954000,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 302250,
      "old.totalIncome": 50000000,
      "new.totalIncome": 50000000
    }
  },
  {
    "id": "TC-025",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 50,000,010",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 50000010
      }
    },
    "expected": {
      "old.finalTax": 19256260,
      "new.finalTax": 18954000,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 302260,
      "old.totalIncome": 50000010,
      "new.totalIncome": 50000010
    }
  },
  {
    "id": "TC-026",
    "category": "Slabs / rebate / surcharge",
    "title": "Ordinary taxable income 60,000,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 60000000
      }
    },
    "expected": {
      "old.finalTax": 25379250,
      "new.finalTax": 22854000,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 2525250,
      "old.totalIncome": 60000000,
      "new.totalIncome": 60000000
    }
  },
  {
    "id": "TC-027",
    "category": "Age / residency",
    "title": "Age 60, resident, ordinary income 800,000",
    "input": {
      "taxYear": "2026-27",
      "age": 60,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 800000
      }
    },
    "expected": {
      "old.finalTax": 72800,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 72800,
      "old.totalIncome": 800000,
      "new.totalIncome": 800000
    }
  },
  {
    "id": "TC-028",
    "category": "Age / residency",
    "title": "Age 80, resident, ordinary income 800,000",
    "input": {
      "taxYear": "2026-27",
      "age": 80,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 800000
      }
    },
    "expected": {
      "old.finalTax": 62400,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 62400,
      "old.totalIncome": 800000,
      "new.totalIncome": 800000
    }
  },
  {
    "id": "TC-029",
    "category": "Age / residency",
    "title": "Age 80, non-resident, ordinary income 800,000",
    "input": {
      "taxYear": "2026-27",
      "age": 80,
      "residentialStatus": "non-resident",
      "otherSources": {
        "enabled": true,
        "other": 800000
      }
    },
    "expected": {
      "old.finalTax": 75400,
      "new.finalTax": 20800,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 54600,
      "old.totalIncome": 800000,
      "new.totalIncome": 800000
    }
  },
  {
    "id": "TC-030",
    "category": "Age / residency",
    "title": "Age 30, rnor, ordinary income 1,200,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "rnor",
      "otherSources": {
        "enabled": true,
        "other": 1200000
      }
    },
    "expected": {
      "old.finalTax": 179400,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 179400,
      "old.totalIncome": 1200000,
      "new.totalIncome": 1200000
    }
  },
  {
    "id": "TC-031",
    "category": "Salary / deductions",
    "title": "Gross salary 30,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 30000
      }
    },
    "expected": {
      "old.finalTax": 0,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "tie",
      "comparison.netSavings": 0,
      "old.totalIncome": 0,
      "new.totalIncome": 0,
      "salaryBreakdown.stdDedOld": 30000,
      "salaryBreakdown.stdDedNew": 30000
    }
  },
  {
    "id": "TC-032",
    "category": "Salary / deductions",
    "title": "Gross salary 550,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 550000
      }
    },
    "expected": {
      "old.finalTax": 0,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "tie",
      "comparison.netSavings": 0,
      "old.totalIncome": 500000,
      "new.totalIncome": 475000,
      "salaryBreakdown.stdDedOld": 50000,
      "salaryBreakdown.stdDedNew": 75000
    }
  },
  {
    "id": "TC-033",
    "category": "Salary / deductions",
    "title": "Gross salary 550,010",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 550010
      }
    },
    "expected": {
      "old.finalTax": 13000,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 13000,
      "old.totalIncome": 500010,
      "new.totalIncome": 475010,
      "salaryBreakdown.stdDedOld": 50000,
      "salaryBreakdown.stdDedNew": 75000
    }
  },
  {
    "id": "TC-034",
    "category": "Salary / deductions",
    "title": "Gross salary 1,275,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1275000
      }
    },
    "expected": {
      "old.finalTax": 187200,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 187200,
      "old.totalIncome": 1225000,
      "new.totalIncome": 1200000,
      "salaryBreakdown.stdDedOld": 50000,
      "salaryBreakdown.stdDedNew": 75000
    }
  },
  {
    "id": "TC-035",
    "category": "Salary / deductions",
    "title": "Gross salary 1,275,010",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1275010
      }
    },
    "expected": {
      "old.finalTax": 187200,
      "new.finalTax": 10,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 187190,
      "old.totalIncome": 1225010,
      "new.totalIncome": 1200010,
      "salaryBreakdown.stdDedOld": 50000,
      "salaryBreakdown.stdDedNew": 75000
    }
  },
  {
    "id": "TC-036",
    "category": "Salary / deductions",
    "title": "Gross salary 1,300,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1300000
      }
    },
    "expected": {
      "old.finalTax": 195000,
      "new.finalTax": 26000,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 169000,
      "old.totalIncome": 1250000,
      "new.totalIncome": 1225000,
      "salaryBreakdown.stdDedOld": 50000,
      "salaryBreakdown.stdDedNew": 75000
    }
  },
  {
    "id": "TC-037",
    "category": "Salary / deductions",
    "title": "Gross salary 1,500,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000
      }
    },
    "expected": {
      "old.finalTax": 257400,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 159900,
      "old.totalIncome": 1450000,
      "new.totalIncome": 1425000,
      "salaryBreakdown.stdDedOld": 50000,
      "salaryBreakdown.stdDedNew": 75000
    }
  },
  {
    "id": "TC-038",
    "category": "Salary / deductions",
    "title": "Investment deduction below cap",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000
      },
      "deductions": {
        "sec123": 100000
      }
    },
    "expected": {
      "old.finalTax": 226200,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 128700,
      "old.totalIncome": 1350000,
      "new.totalIncome": 1425000,
      "old.allowedCh8": 100000,
      "new.allowedCh8": 0
    }
  },
  {
    "id": "TC-039",
    "category": "Salary / deductions",
    "title": "Investment deduction above cap",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000
      },
      "deductions": {
        "sec123": 200000
      }
    },
    "expected": {
      "old.finalTax": 210600,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 113100,
      "old.totalIncome": 1300000,
      "new.totalIncome": 1425000,
      "old.allowedCh8": 150000,
      "new.allowedCh8": 0
    }
  },
  {
    "id": "TC-040",
    "category": "Salary / deductions",
    "title": "Self NPS above cap",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000
      },
      "deductions": {
        "sec124_3": 75000
      }
    },
    "expected": {
      "old.finalTax": 241800,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 144300,
      "old.totalIncome": 1400000,
      "new.totalIncome": 1425000,
      "old.allowedCh8": 50000,
      "new.allowedCh8": 0
    }
  },
  {
    "id": "TC-041",
    "category": "Salary / deductions",
    "title": "Combined investment and self NPS",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000
      },
      "deductions": {
        "sec123": 150000,
        "sec124_3": 50000
      }
    },
    "expected": {
      "old.finalTax": 195000,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 97500,
      "old.totalIncome": 1250000,
      "new.totalIncome": 1425000,
      "old.allowedCh8": 200000,
      "new.allowedCh8": 0
    }
  },
  {
    "id": "TC-042",
    "category": "Salary / deductions",
    "title": "Health insurance self and parents",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000
      },
      "deductions": {
        "sec126Self": 30000,
        "sec126Parents": 30000
      }
    },
    "expected": {
      "old.finalTax": 241800,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 144300,
      "old.totalIncome": 1400000,
      "new.totalIncome": 1425000,
      "old.allowedCh8": 50000,
      "new.allowedCh8": 0
    }
  },
  {
    "id": "TC-043",
    "category": "Salary / deductions",
    "title": "Senior parents health insurance cap",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000
      },
      "deductions": {
        "parentsSenior": true,
        "sec126Parents": 65000
      }
    },
    "expected": {
      "old.finalTax": 241800,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 144300,
      "old.totalIncome": 1400000,
      "new.totalIncome": 1425000,
      "old.allowedCh8": 50000,
      "new.allowedCh8": 0
    }
  },
  {
    "id": "TC-044",
    "category": "Salary / deductions",
    "title": "Shared preventive check-up cap",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000
      },
      "deductions": {
        "sec126SelfPreventive": 4000,
        "sec126ParentsPreventive": 4000
      }
    },
    "expected": {
      "old.finalTax": 255840,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 158340,
      "old.totalIncome": 1445000,
      "new.totalIncome": 1425000,
      "old.allowedCh8": 5000,
      "new.allowedCh8": 0
    }
  },
  {
    "id": "TC-045",
    "category": "Salary / deductions",
    "title": "Uninsured senior parent medical costs",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000
      },
      "deductions": {
        "parentsSenior": true,
        "parentsUninsuredVerified": true,
        "sec126ParentsMedExp": 65000
      }
    },
    "expected": {
      "old.finalTax": 241800,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 144300,
      "old.totalIncome": 1400000,
      "new.totalIncome": 1425000,
      "old.allowedCh8": 50000,
      "new.allowedCh8": 0
    }
  },
  {
    "id": "TC-046",
    "category": "Salary / deductions",
    "title": "private employer NPS ceiling",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000,
        "npsEligibleSalary": 1000000,
        "employerNps": 140000,
        "employerType": "private"
      }
    },
    "expected": {
      "old.finalTax": 226200,
      "new.finalTax": 75660,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 150540,
      "old.totalIncome": 1350000,
      "new.totalIncome": 1285000,
      "old.allowedCh8": 100000,
      "new.allowedCh8": 140000
    }
  },
  {
    "id": "TC-047",
    "category": "Salary / deductions",
    "title": "govt employer NPS ceiling",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000,
        "npsEligibleSalary": 1000000,
        "employerNps": 160000,
        "employerType": "govt"
      }
    },
    "expected": {
      "old.finalTax": 213720,
      "new.finalTax": 75660,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 138060,
      "old.totalIncome": 1310000,
      "new.totalIncome": 1285000,
      "old.allowedCh8": 140000,
      "new.allowedCh8": 140000
    }
  },
  {
    "id": "TC-048",
    "category": "Salary / deductions",
    "title": "HRA delhi, rent 420,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000,
        "hraPeriods": [
          {
            "salary": 600000,
            "hra": 350000,
            "rent": 420000,
            "city": "delhi",
            "eligible": true
          }
        ]
      }
    },
    "expected": {
      "old.finalTax": 163800,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 66300,
      "old.totalIncome": 1150000,
      "new.totalIncome": 1425000,
      "salaryBreakdown.hraExemption": 300000
    }
  },
  {
    "id": "TC-049",
    "category": "Salary / deductions",
    "title": "HRA other, rent 420,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000,
        "hraPeriods": [
          {
            "salary": 600000,
            "hra": 350000,
            "rent": 420000,
            "city": "other",
            "eligible": true
          }
        ]
      }
    },
    "expected": {
      "old.finalTax": 182520,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 85020,
      "old.totalIncome": 1210000,
      "new.totalIncome": 1425000,
      "salaryBreakdown.hraExemption": 240000
    }
  },
  {
    "id": "TC-050",
    "category": "Salary / deductions",
    "title": "HRA delhi, rent 50,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000,
        "hraPeriods": [
          {
            "salary": 600000,
            "hra": 350000,
            "rent": 50000,
            "city": "delhi",
            "eligible": true
          }
        ]
      }
    },
    "expected": {
      "old.finalTax": 257400,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 159900,
      "old.totalIncome": 1450000,
      "new.totalIncome": 1425000,
      "salaryBreakdown.hraExemption": 0
    }
  },
  {
    "id": "TC-051",
    "category": "Salary / deductions",
    "title": "Professional tax paid 2,500",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000,
        "professionalTax": 2500
      }
    },
    "expected": {
      "old.finalTax": 256620,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 159120,
      "old.totalIncome": 1447500,
      "new.totalIncome": 1425000
    }
  },
  {
    "id": "TC-052",
    "category": "Salary / deductions",
    "title": "Old regime wins with HRA, investment and self NPS",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000,
        "hraPeriods": [
          {
            "salary": 1000000,
            "hra": 500000,
            "rent": 600000,
            "city": "delhi",
            "eligible": true
          }
        ]
      },
      "deductions": {
        "sec123": 150000,
        "sec124_3": 50000
      }
    },
    "expected": {
      "old.finalTax": 65000,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "old",
      "comparison.netSavings": 32500,
      "old.totalIncome": 750000,
      "new.totalIncome": 1425000,
      "salaryBreakdown.hraExemption": 500000,
      "old.allowedCh8": 200000
    }
  },
  {
    "id": "TC-053",
    "category": "Property / other sources",
    "title": "Family pension 300,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 0,
        "familyPension": 300000
      }
    },
    "expected": {
      "old.finalTax": 0,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "tie",
      "comparison.netSavings": 0,
      "old.totalIncome": 285000,
      "new.totalIncome": 275000,
      "otherSourcesBreakdown.familyPensionDedOld": 15000,
      "otherSourcesBreakdown.familyPensionDedNew": 25000
    }
  },
  {
    "id": "TC-054",
    "category": "Property / other sources",
    "title": "Family pension plus taxable ordinary income",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1200000,
        "familyPension": 30000
      }
    },
    "expected": {
      "old.finalTax": 185640,
      "new.finalTax": 20800,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 164840,
      "old.totalIncome": 1220000,
      "new.totalIncome": 1220000,
      "otherSourcesBreakdown.familyPensionDedOld": 10000,
      "otherSourcesBreakdown.familyPensionDedNew": 10000
    }
  },
  {
    "id": "TC-055",
    "category": "Property / other sources",
    "title": "Non-senior savings and FD interest",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 800000,
        "savingsInterest": 15000,
        "fdInterest": 60000
      }
    },
    "expected": {
      "old.finalTax": 88920,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 88920,
      "old.totalIncome": 865000,
      "new.totalIncome": 875000,
      "old.allowedCh8": 10000
    }
  },
  {
    "id": "TC-056",
    "category": "Property / other sources",
    "title": "Senior deposit interest deduction",
    "input": {
      "taxYear": "2026-27",
      "age": 65,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 800000,
        "savingsInterest": 15000,
        "fdInterest": 60000
      }
    },
    "expected": {
      "old.finalTax": 78000,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 78000,
      "old.totalIncome": 825000,
      "new.totalIncome": 875000,
      "old.allowedCh8": 50000
    }
  },
  {
    "id": "TC-057",
    "category": "Property / other sources",
    "title": "Self-occupied interest 250,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000
      },
      "houseProperty": {
        "enabled": true,
        "type": "self",
        "interest": 250000
      }
    },
    "expected": {
      "old.finalTax": 195000,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 97500,
      "old.totalIncome": 1250000,
      "new.totalIncome": 1425000,
      "hpResult.oldHpLossSetOff": 200000
    }
  },
  {
    "id": "TC-058",
    "category": "Property / other sources",
    "title": "Self-occupied restricted interest cap 30,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000
      },
      "houseProperty": {
        "enabled": true,
        "type": "self",
        "interest": 100000,
        "selfOccupiedCap": 30000
      }
    },
    "expected": {
      "old.finalTax": 248040,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 150540,
      "old.totalIncome": 1420000,
      "new.totalIncome": 1425000,
      "hpResult.oldHpLossSetOff": 30000
    }
  },
  {
    "id": "TC-059",
    "category": "Property / other sources",
    "title": "Let-out NAV 300,000, interest 100,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000
      },
      "houseProperty": {
        "enabled": true,
        "type": "letout",
        "netAnnualRent": 300000,
        "interest": 100000
      }
    },
    "expected": {
      "old.finalTax": 291720,
      "new.finalTax": 114660,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 177060,
      "old.totalIncome": 1560000,
      "new.totalIncome": 1535000,
      "hpResult.oldHpIncome": 110000,
      "hpResult.newHpIncome": 110000
    }
  },
  {
    "id": "TC-060",
    "category": "Property / other sources",
    "title": "Let-out property loss 300,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000
      },
      "houseProperty": {
        "enabled": true,
        "type": "letout",
        "netAnnualRent": 0,
        "interest": 300000
      }
    },
    "expected": {
      "old.finalTax": 195000,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 97500,
      "old.totalIncome": 1250000,
      "new.totalIncome": 1425000,
      "hpResult.oldHpLossSetOff": 200000,
      "hpResult.oldHpLossCarryForward": 100000,
      "hpResult.newHpIncome": 0
    }
  },
  {
    "id": "TC-061",
    "category": "Property / other sources",
    "title": "House loss limited by other income",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 50000
      },
      "houseProperty": {
        "enabled": true,
        "type": "letout",
        "interest": 300000
      }
    },
    "expected": {
      "old.finalTax": 0,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "tie",
      "comparison.netSavings": 0,
      "old.totalIncome": 0,
      "new.totalIncome": 50000,
      "hpResult.oldHpLossSetOff": 50000,
      "hpResult.oldHpLossCarryForward": 250000
    }
  },
  {
    "id": "TC-062",
    "category": "Property / other sources",
    "title": "Resident dividend taxed at slab",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1200000,
        "dividend": 300000
      }
    },
    "expected": {
      "old.finalTax": 273000,
      "new.finalTax": 109200,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 163800,
      "old.totalIncome": 1500000,
      "new.totalIncome": 1500000
    }
  },
  {
    "id": "TC-063",
    "category": "Capital gains / special rates",
    "title": "Equity LTCG 125,000 with ordinary income 15L",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1500000
      },
      "capitalGains": {
        "enabled": true,
        "ltcg198": 125000
      }
    },
    "expected": {
      "old.finalTax": 273000,
      "new.finalTax": 109200,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 163800,
      "old.totalIncome": 1625000,
      "new.totalIncome": 1625000,
      "old.cgResult.tax198": 0.0,
      "new.cgResult.tax198": 0.0
    }
  },
  {
    "id": "TC-064",
    "category": "Capital gains / special rates",
    "title": "Equity LTCG 125,010 with ordinary income 15L",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1500000
      },
      "capitalGains": {
        "enabled": true,
        "ltcg198": 125010
      }
    },
    "expected": {
      "old.finalTax": 273000,
      "new.finalTax": 109200,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 163800,
      "old.totalIncome": 1625010,
      "new.totalIncome": 1625010,
      "old.cgResult.tax198": 1.25,
      "new.cgResult.tax198": 1.25
    }
  },
  {
    "id": "TC-065",
    "category": "Capital gains / special rates",
    "title": "Equity LTCG 300,000 with ordinary income 15L",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1500000
      },
      "capitalGains": {
        "enabled": true,
        "ltcg198": 300000
      }
    },
    "expected": {
      "old.finalTax": 295750,
      "new.finalTax": 131950,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 163800,
      "old.totalIncome": 1800000,
      "new.totalIncome": 1800000,
      "old.cgResult.tax198": 21875.0,
      "new.cgResult.tax198": 21875.0
    }
  },
  {
    "id": "TC-066",
    "category": "Capital gains / special rates",
    "title": "STT equity STCG 200,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1500000
      },
      "capitalGains": {
        "enabled": true,
        "stcg196": 200000
      }
    },
    "expected": {
      "old.finalTax": 314600,
      "new.finalTax": 150800,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 163800,
      "old.totalIncome": 1700000,
      "new.totalIncome": 1700000
    }
  },
  {
    "id": "TC-067",
    "category": "Capital gains / special rates",
    "title": "Other LTCG 400,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1500000
      },
      "capitalGains": {
        "enabled": true,
        "ltcg197Other": 400000
      }
    },
    "expected": {
      "old.finalTax": 325000,
      "new.finalTax": 161200,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 163800,
      "old.totalIncome": 1900000,
      "new.totalIncome": 1900000
    }
  },
  {
    "id": "TC-068",
    "category": "Capital gains / special rates",
    "title": "Eligible pre-23 July 2024 property: indexed tax lower",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1500000
      },
      "capitalGains": {
        "enabled": true,
        "ltcg197PropUnindexed": 1000000,
        "ltcg197PropIndexed": 400000
      }
    },
    "expected": {
      "old.finalTax": 356200,
      "new.finalTax": 192400,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 163800,
      "old.totalIncome": 2500000,
      "new.totalIncome": 2500000,
      "old.cgResult.grandfatheringRelief": 45000
    }
  },
  {
    "id": "TC-069",
    "category": "Capital gains / special rates",
    "title": "Eligible pre-23 July 2024 property: unindexed tax lower",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1500000
      },
      "capitalGains": {
        "enabled": true,
        "ltcg197PropUnindexed": 1000000,
        "ltcg197PropIndexed": 900000
      }
    },
    "expected": {
      "old.finalTax": 403000,
      "new.finalTax": 239200,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 163800,
      "old.totalIncome": 2500000,
      "new.totalIncome": 2500000
    }
  },
  {
    "id": "TC-070",
    "category": "Capital gains / special rates",
    "title": "Resident only STCG 800,000: basic exemption offset",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "capitalGains": {
        "enabled": true,
        "stcg196": 800000
      }
    },
    "expected": {
      "old.finalTax": 114400,
      "new.finalTax": 83200,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 31200,
      "old.totalIncome": 800000,
      "new.totalIncome": 800000
    }
  },
  {
    "id": "TC-071",
    "category": "Capital gains / special rates",
    "title": "Resident only equity LTCG 800,000",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "capitalGains": {
        "enabled": true,
        "ltcg198": 800000
      }
    },
    "expected": {
      "old.finalTax": 55250,
      "new.finalTax": 35750,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 19500,
      "old.totalIncome": 800000,
      "new.totalIncome": 800000
    }
  },
  {
    "id": "TC-072",
    "category": "Capital gains / special rates",
    "title": "Equity STCG with LTCG loss: no set-off",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1500000
      },
      "capitalGains": {
        "enabled": true,
        "stcg196": 200000,
        "ltcg198": -100000
      }
    },
    "expected": {
      "old.finalTax": 314600,
      "new.finalTax": 150800,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 163800,
      "old.totalIncome": 1700000,
      "new.totalIncome": 1700000,
      "capitalLosses.longCarryForward": 100000
    }
  },
  {
    "id": "TC-073",
    "category": "Capital gains / special rates",
    "title": "Short-term loss offsets equity LTCG",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1500000
      },
      "capitalGains": {
        "enabled": true,
        "stcg196": -100000,
        "ltcg198": 400000
      }
    },
    "expected": {
      "old.finalTax": 295750,
      "new.finalTax": 131950,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 163800,
      "old.totalIncome": 1800000,
      "new.totalIncome": 1800000
    }
  },
  {
    "id": "TC-074",
    "category": "Capital gains / special rates",
    "title": "Non-STT ordinary short-term gain",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 800000
      },
      "capitalGains": {
        "enabled": true,
        "otherStcg": 400000
      }
    },
    "expected": {
      "old.finalTax": 179400,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 179400,
      "old.totalIncome": 1200000,
      "new.totalIncome": 1200000
    }
  },
  {
    "id": "TC-075",
    "category": "Capital gains / special rates",
    "title": "Lottery taxable at 30%; no basic exemption offset",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1500000,
        "lotteryWinnings": 100000,
        "specialIncomeVerified": true
      }
    },
    "expected": {
      "old.finalTax": 304200,
      "new.finalTax": 140400,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 163800,
      "old.totalIncome": 1600000,
      "new.totalIncome": 1600000
    }
  },
  {
    "id": "TC-076",
    "category": "Capital gains / special rates",
    "title": "Verified VDA gain taxed at 30%",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1500000,
        "vdaTaxableGain": 200000,
        "specialIncomeVerified": true
      }
    },
    "expected": {
      "old.finalTax": 335400,
      "new.finalTax": 171600,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 163800,
      "old.totalIncome": 1700000,
      "new.totalIncome": 1700000
    }
  },
  {
    "id": "TC-077",
    "category": "Business / losses",
    "title": "Ordinary business profits differ by regime",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "pgbp": {
        "enabled": true,
        "netProfit": 1500000,
        "netProfitNew": 1600000
      }
    },
    "expected": {
      "old.finalTax": 273000,
      "new.finalTax": 124800,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 148200,
      "old.totalIncome": 1500000,
      "new.totalIncome": 1600000
    }
  },
  {
    "id": "TC-078",
    "category": "Business / losses",
    "title": "Business loss cannot offset salary",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000
      },
      "pgbp": {
        "enabled": true,
        "netProfit": -200000
      }
    },
    "expected": {
      "old.finalTax": 257400,
      "new.finalTax": 97500,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 159900,
      "old.totalIncome": 1450000,
      "new.totalIncome": 1425000,
      "businessLosses.oldCarryForward": 200000,
      "businessLosses.newCarryForward": 200000
    }
  },
  {
    "id": "TC-079",
    "category": "Business / losses",
    "title": "Business loss offsets ordinary other income",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "otherSources": {
        "enabled": true,
        "other": 1500000
      },
      "pgbp": {
        "enabled": true,
        "netProfit": -200000
      }
    },
    "expected": {
      "old.finalTax": 210600,
      "new.finalTax": 78000,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 132600,
      "old.totalIncome": 1300000,
      "new.totalIncome": 1300000
    }
  },
  {
    "id": "TC-080",
    "category": "Business / losses",
    "title": "Section 58 6% fully qualifying digital receipts",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "pgbp": {
        "enabled": true,
        "mode": "44ad",
        "eligible": true,
        "actualProfit": 0,
        "turnover": 20000000,
        "qualifyingDigital": 20000000,
        "cashReceipts": 0
      }
    },
    "expected": {
      "old.finalTax": 179400,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 179400,
      "old.totalIncome": 1200000,
      "new.totalIncome": 1200000,
      "businessBreakdown.old": 1200000
    }
  },
  {
    "id": "TC-081",
    "category": "Business / losses",
    "title": "Section 58 8% non-qualifying receipts",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "pgbp": {
        "enabled": true,
        "mode": "44ad",
        "eligible": true,
        "actualProfit": 0,
        "turnover": 20000000,
        "qualifyingDigital": 0,
        "cashReceipts": 20000000
      }
    },
    "expected": {
      "old.finalTax": 304200,
      "new.finalTax": 124800,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 179400,
      "old.totalIncome": 1600000,
      "new.totalIncome": 1600000
    }
  },
  {
    "id": "TC-082",
    "category": "Business / losses",
    "title": "Section 58 maximum turnover, exactly 5% cash",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "pgbp": {
        "enabled": true,
        "mode": "44ad",
        "eligible": true,
        "actualProfit": 0,
        "turnover": 30000000,
        "qualifyingDigital": 28500000,
        "cashReceipts": 1500000
      }
    },
    "expected": {
      "old.finalTax": 375960,
      "new.finalTax": 172640,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 203320,
      "old.totalIncome": 1830000,
      "new.totalIncome": 1830000
    }
  },
  {
    "id": "TC-083",
    "category": "Business / losses",
    "title": "Section 58 actual profit higher than presumptive",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "pgbp": {
        "enabled": true,
        "mode": "44ad",
        "eligible": true,
        "actualProfit": 1500000,
        "turnover": 10000000,
        "qualifyingDigital": 10000000,
        "cashReceipts": 0
      }
    },
    "expected": {
      "old.finalTax": 273000,
      "new.finalTax": 109200,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 163800,
      "old.totalIncome": 1500000,
      "new.totalIncome": 1500000
    }
  },
  {
    "id": "TC-084",
    "category": "Business / losses",
    "title": "Section 58 specified profession max receipts at 5% cash",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "pgbp": {
        "enabled": true,
        "mode": "44ada",
        "eligible": true,
        "actualProfit": 0,
        "turnover": 7500000,
        "cashReceipts": 375000
      }
    },
    "expected": {
      "old.finalTax": 975000,
      "new.finalTax": 733200,
      "comparison.recommendedRegime": "new",
      "comparison.netSavings": 241800,
      "old.totalIncome": 3750000,
      "new.totalIncome": 3750000
    }
  },
  {
    "id": "TC-085",
    "category": "Business / losses",
    "title": "Goods carriage mixed heavy and light vehicles",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "pgbp": {
        "enabled": true,
        "mode": "44ae",
        "eligible": true,
        "actualProfit": 0,
        "maxVehicles": 2,
        "lightVehicleMonths": 12,
        "heavyVehicleTonMonths": 144
      }
    },
    "expected": {
      "old.finalTax": 0,
      "new.finalTax": 0,
      "comparison.recommendedRegime": "tie",
      "comparison.netSavings": 0,
      "old.totalIncome": 234000,
      "new.totalIncome": 234000,
      "businessBreakdown.old": 234000,
      "businessBreakdown.new": 234000
    }
  },
  {
    "id": "TC-086",
    "category": "Validation / guardrails",
    "title": "Unsupported tax year",
    "input": {
      "taxYear": "2027-28",
      "age": 30,
      "residentialStatus": "resident"
    },
    "expected": {
      "reject": true,
      "reason": "Reject unconfigured tax year; do not reuse current-year rates."
    }
  },
  {
    "id": "TC-087",
    "category": "Validation / guardrails",
    "title": "Negative gross salary",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": -1
      }
    },
    "expected": {
      "reject": true,
      "reason": "Reject negative salary."
    }
  },
  {
    "id": "TC-088",
    "category": "Validation / guardrails",
    "title": "Numeric input supplied as string",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": "1500000"
      }
    },
    "expected": {
      "reject": true,
      "reason": "Reject or explicitly validate/normalize; engine contract requires a number."
    }
  },
  {
    "id": "TC-089",
    "category": "Validation / guardrails",
    "title": "Invalid age",
    "input": {
      "taxYear": "2026-27",
      "age": -1,
      "residentialStatus": "resident"
    },
    "expected": {
      "reject": true,
      "reason": "Reject invalid age."
    }
  },
  {
    "id": "TC-090",
    "category": "Validation / guardrails",
    "title": "Invalid residency",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "unknown"
    },
    "expected": {
      "reject": true,
      "reason": "Reject unknown residential status."
    }
  },
  {
    "id": "TC-091",
    "category": "Validation / guardrails",
    "title": "Exemptions exceed gross salary",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 100000,
        "oldRegimeExemption": 200000
      }
    },
    "expected": {
      "reject": true,
      "reason": "Reject impossible exemption."
    }
  },
  {
    "id": "TC-092",
    "category": "Validation / guardrails",
    "title": "Unverified HRA",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000,
        "hraPeriods": [
          {
            "salary": 600000,
            "hra": 200000,
            "rent": 240000,
            "city": "delhi"
          }
        ]
      }
    },
    "expected": {
      "reject": true,
      "reason": "Require HRA eligibility confirmation."
    }
  },
  {
    "id": "TC-093",
    "category": "Validation / guardrails",
    "title": "Unverified senior medical expenditure",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "salary": {
        "enabled": true,
        "gross": 1500000
      },
      "deductions": {
        "parentsSenior": true,
        "sec126ParentsMedExp": 10000
      }
    },
    "expected": {
      "reject": true,
      "reason": "Require uninsured status and eligible payment verification."
    }
  },
  {
    "id": "TC-094",
    "category": "Validation / guardrails",
    "title": "Business turnover above enhanced ceiling",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "pgbp": {
        "enabled": true,
        "mode": "44ad",
        "eligible": true,
        "actualProfit": 0,
        "turnover": 30000010,
        "qualifyingDigital": 30000010,
        "cashReceipts": 0
      }
    },
    "expected": {
      "reject": true,
      "reason": "Reject Section 58 business scheme above 3 crore."
    }
  },
  {
    "id": "TC-095",
    "category": "Validation / guardrails",
    "title": "Cash fraction just above 5%",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "pgbp": {
        "enabled": true,
        "mode": "44ad",
        "eligible": true,
        "actualProfit": 0,
        "turnover": 30000000,
        "qualifyingDigital": 28499990,
        "cashReceipts": 1500010
      }
    },
    "expected": {
      "reject": true,
      "reason": "Reject enhanced threshold when cash exceeds 5%."
    }
  },
  {
    "id": "TC-096",
    "category": "Validation / guardrails",
    "title": "Profession receipts above 75L",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "pgbp": {
        "enabled": true,
        "mode": "44ada",
        "eligible": true,
        "actualProfit": 0,
        "turnover": 7500010,
        "cashReceipts": 0
      }
    },
    "expected": {
      "reject": true,
      "reason": "Reject specified profession enhanced limit."
    }
  },
  {
    "id": "TC-097",
    "category": "Validation / guardrails",
    "title": "More than ten goods vehicles",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "pgbp": {
        "enabled": true,
        "mode": "44ae",
        "eligible": true,
        "actualProfit": 0,
        "maxVehicles": 11,
        "lightVehicleMonths": 120,
        "heavyVehicleTonMonths": 0
      }
    },
    "expected": {
      "reject": true,
      "reason": "Reject goods carriage scheme."
    }
  },
  {
    "id": "TC-098",
    "category": "Validation / guardrails",
    "title": "Nonresident dividend rate unsupported",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "non-resident",
      "otherSources": {
        "enabled": true,
        "other": 0,
        "dividend": 100000
      }
    },
    "expected": {
      "reject": true,
      "reason": "Require special-rate/treaty analysis; no ordinary slab approximation."
    }
  },
  {
    "id": "TC-099",
    "category": "Validation / guardrails",
    "title": "Competing special gains with unused basic exemption",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "capitalGains": {
        "enabled": true,
        "stcg196": 300000,
        "ltcg198": 400000
      }
    },
    "expected": {
      "reject": true,
      "reason": "Current release guard: allocation requires manual verification."
    }
  },
  {
    "id": "TC-100",
    "category": "Validation / guardrails",
    "title": "Unverified brought-forward losses",
    "input": {
      "taxYear": "2026-27",
      "age": 30,
      "residentialStatus": "resident",
      "broughtForward": {
        "old": {
          "house": 10000
        }
      }
    },
    "expected": {
      "reject": true,
      "reason": "Require verified eligible balance before set-off."
    }
  }
];

const read = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj);
for (const c of cases) {
  test(`${c.id} | ${c.category} | ${c.title}`, () => {
    if (c.expected.reject) {
      assert.throws(() => runTaxComparison(structuredClone(c.input)), { name: /^(RangeError|TypeError)$/ }, c.expected.reason);
      return;
    }
    const result = runTaxComparison(structuredClone(c.input));
    for (const [path, expected] of Object.entries(c.expected)) {
      const actual = read(result, path);
      if (typeof expected === 'number' && !Number.isInteger(expected)) {
        assert.ok(Math.abs(actual - expected) < 1e-7, `${path}: expected ${expected}, got ${actual}`);
      } else {
        assert.equal(actual, expected, path);
      }
    }
  });
}

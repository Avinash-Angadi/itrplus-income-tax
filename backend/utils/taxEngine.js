/**
 * ITRPLUS Tax Engine
 * Implements India individual income tax computation for FY 2024-25 (AY 2025-26)
 * for both the Old Regime and the New Regime (default regime).
 *
 * This is intentionally a pure, stateless module (no DB/HTTP concerns) so it can be
 * unit-tested in isolation and reused by both the API and any batch/report jobs.
 */

const OLD_REGIME_SLABS = [
  { upto: 250000, rate: 0 },
  { upto: 500000, rate: 0.05 },
  { upto: 1000000, rate: 0.2 },
  { upto: Infinity, rate: 0.3 },
];

// New regime slabs, FY 2024-25
const NEW_REGIME_SLABS = [
  { upto: 300000, rate: 0 },
  { upto: 700000, rate: 0.05 },
  { upto: 1000000, rate: 0.1 },
  { upto: 1200000, rate: 0.15 },
  { upto: 1500000, rate: 0.2 },
  { upto: Infinity, rate: 0.3 },
];

const STANDARD_DEDUCTION = { old: 50000, new: 75000 };
const SECTION_80C_LIMIT = 150000;
const SECTION_80D_LIMIT_SELF = 25000;
const CESS_RATE = 0.04;

function slabTax(taxableIncome, slabs) {
  let tax = 0;
  let lastLimit = 0;
  for (const slab of slabs) {
    if (taxableIncome <= lastLimit) break;
    const taxableInThisSlab = Math.min(taxableIncome, slab.upto) - lastLimit;
    tax += taxableInThisSlab * slab.rate;
    lastLimit = slab.upto;
  }
  return tax;
}

function section87ARebate(taxableIncome, tax, regime) {
  // Old regime: rebate if taxable income <= 5,00,000, capped at tax payable or 12,500
  if (regime === "old") {
    if (taxableIncome <= 500000) return Math.min(tax, 12500);
    return 0;
  }
  // New regime: rebate if taxable income <= 7,00,000, capped at tax payable or 25,000
  if (taxableIncome <= 700000) return Math.min(tax, 25000);
  return 0;
}

/**
 * @param {Object} input
 * @param {number} input.grossSalary
 * @param {number} input.otherIncome
 * @param {number} input.homeLoanInterest - Section 24(b), old regime only, capped 200000
 * @param {number} input.section80C - PPF, ELSS, LIC etc, old regime only, capped 150000
 * @param {number} input.section80D - Health insurance premium, old regime only, capped 25000
 * @param {"old"|"new"} input.regime
 * @returns {Object} full computation breakdown
 */
function computeTax(input) {
  const {
    grossSalary = 0,
    otherIncome = 0,
    homeLoanInterest = 0,
    section80C = 0,
    section80D = 0,
    regime = "new",
  } = input;

  const grossIncome = Number(grossSalary) + Number(otherIncome);
  const standardDeduction = STANDARD_DEDUCTION[regime];

  let deductions = standardDeduction;
  let cappedHomeLoan = 0;
  let capped80C = 0;
  let capped80D = 0;

  if (regime === "old") {
    cappedHomeLoan = Math.min(Number(homeLoanInterest) || 0, 200000);
    capped80C = Math.min(Number(section80C) || 0, SECTION_80C_LIMIT);
    capped80D = Math.min(Number(section80D) || 0, SECTION_80D_LIMIT_SELF);
    deductions += cappedHomeLoan + capped80C + capped80D;
  }

  const taxableIncome = Math.max(0, grossIncome - deductions);
  const slabs = regime === "old" ? OLD_REGIME_SLABS : NEW_REGIME_SLABS;
  const taxBeforeRebate = slabTax(taxableIncome, slabs);
  const rebate = section87ARebate(taxableIncome, taxBeforeRebate, regime);
  const taxAfterRebate = Math.max(0, taxBeforeRebate - rebate);
  const cess = taxAfterRebate * CESS_RATE;
  const totalTaxLiability = Math.round(taxAfterRebate + cess);

  return {
    regime,
    grossIncome: round2(grossIncome),
    standardDeduction,
    deductionsApplied: {
      homeLoanInterest: cappedHomeLoan,
      section80C: capped80C,
      section80D: capped80D,
      standardDeduction,
    },
    totalDeductions: round2(deductions),
    taxableIncome: round2(taxableIncome),
    taxBeforeRebate: round2(taxBeforeRebate),
    rebate87A: round2(rebate),
    taxAfterRebate: round2(taxAfterRebate),
    healthAndEducationCess: round2(cess),
    totalTaxLiability,
  };
}

/** Runs both regimes and tells the caller which one is cheaper. */
function compareRegimes(input) {
  const oldResult = computeTax({ ...input, regime: "old" });
  const newResult = computeTax({ ...input, regime: "new" });
  const recommended =
    oldResult.totalTaxLiability <= newResult.totalTaxLiability ? "old" : "new";
  return { old: oldResult, new: newResult, recommended };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

module.exports = { computeTax, compareRegimes, OLD_REGIME_SLABS, NEW_REGIME_SLABS };

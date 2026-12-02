// Employer cost of one hire in Canada. Pure math, no DOM: unit-tested in Node.
import { sum } from './fin.js';

// verify: every figure is for 2026. Confirm each one with CRA and the Ontario government
// before relying on the output. Change a value here and every calculation follows.
export const RATES = {
  asOf: 2026,
  verify: 'Confirm each figure for the current year before relying on it.',
  cppRate: 0.0595,           // CPP employer rate (matches the employee rate)
  cppExemption: 3500,        // basic exemption, taken off pay before the CPP rate applies
  ympe: 74600,               // year's maximum pensionable earnings
  cpp2Rate: 0.04,            // CPP2 employer rate on pay between YMPE and YAMPE
  yampe: 85000,              // year's additional maximum pensionable earnings
  eiEmployeeRate: 0.0163,    // EI premium rate paid by the employee
  eiEmployerMultiplier: 1.4, // the employer pays 1.4 times the employee premium
  eiMaxInsurable: 68900,     // maximum insurable earnings
  ehtRate: 0.0195,           // Ontario EHT top rate, on payroll above the exemption
  ehtExemption: 1000000,     // Ontario EHT exemption on total annual payroll
};

const nonNeg = (x) => Math.max(0, Number(x) || 0);

/** Annual gross pay and paid hours. Hourly pay assumes hoursPerWeek for 52 weeks. */
export function annualPay({ basis = 'salary', salary = 0, hourly = 0, hoursPerWeek = 37.5 } = {}) {
  const hours = nonNeg(hoursPerWeek) * 52;
  const pay = basis === 'hourly' ? nonNeg(hourly) * hours : nonNeg(salary);
  return { pay, hours };
}

/** Employer CPP: rate x (pay up to YMPE, minus the basic exemption), never below zero. */
export function cppEmployer(pay, rates = RATES) {
  return rates.cppRate * Math.max(0, Math.min(nonNeg(pay), rates.ympe) - rates.cppExemption);
}

/** Employer CPP2: rate x (pay between YMPE and YAMPE). */
export function cpp2Employer(pay, rates = RATES) {
  return rates.cpp2Rate * Math.max(0, Math.min(nonNeg(pay), rates.yampe) - rates.ympe);
}

/** Employer EI: 1.4 x employee rate x insurable pay, capped at the maximum insurable earnings. */
export function eiEmployer(pay, rates = RATES) {
  return rates.eiEmployeeRate * rates.eiEmployerMultiplier * Math.min(nonNeg(pay), rates.eiMaxInsurable);
}

/** Ontario EHT on a total annual payroll. Zero until payroll passes the exemption. */
export function ehtOnPayroll(payroll, rates = RATES) {
  return Math.max(0, nonNeg(payroll) - rates.ehtExemption) * rates.ehtRate;
}

/**
 * Employer cost of one hire.
 * input: { pay, hours, vacationPct (percent), ontario (bool), companyPayroll (includes this hire),
 *          benefits, other }. Every money input is annual CAD.
 * Returns cost lines, the total, the cost as a fraction of pay, and the cost per hour worked.
 */
export function hireCost(input, rates = RATES) {
  const pay = nonNeg(input.pay);
  const hours = nonNeg(input.hours);
  const payroll = nonNeg(input.companyPayroll);
  // Vacation pay is pensionable and insurable, so CPP, EI and EHT use pay + vacation.
  const vacation = (pay * nonNeg(input.vacationPct)) / 100;
  const earnings = pay + vacation;
  // EHT caused by this hire: payroll with the hire minus payroll without it.
  const eht = input.ontario
    ? ehtOnPayroll(payroll, rates) - ehtOnPayroll(Math.max(0, payroll - earnings), rates)
    : 0;
  const lines = {
    pay,
    vacation,
    cpp: cppEmployer(earnings, rates),
    cpp2: cpp2Employer(earnings, rates),
    ei: eiEmployer(earnings, rates),
    eht,
    benefits: nonNeg(input.benefits),
    other: nonNeg(input.other),
  };
  const total = sum(Object.values(lines));
  return {
    lines,
    total,
    statutory: lines.cpp + lines.cpp2 + lines.ei + lines.eht,
    overhead: total - pay,
    pctOfPay: pay > 0 ? total / pay : 0,
    perHour: hours > 0 ? total / hours : 0,
  };
}

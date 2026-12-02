import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RATES, annualPay, cppEmployer, cpp2Employer, eiEmployer, ehtOnPayroll, hireCost } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

test('rates are the 2026 set and marked for checking', () => {
  assert.equal(RATES.asOf, 2026);
  assert.equal(RATES.cppRate, 0.0595);
  assert.equal(RATES.ympe, 74600);
});

// Hand-worked: (60000 - 3500) x 0.0595 = 56500 x 0.0595 = 3361.75
test('CPP on 60,000 is 3361.75', () => near(cppEmployer(60000), 3361.75));

// Hand-worked: 60000 x 4% = 2400
test('vacation pay at 4% of 60,000 is 2400', () => {
  const c = hireCost({ pay: 60000, hours: 1950, vacationPct: 4, companyPayroll: 640000 });
  near(c.lines.vacation, 2400);
});

// Hand-worked: (85000 - 74600) x 0.04 = 10400 x 0.04 = 416
test('CPP2 on 90,000 is 416', () => near(cpp2Employer(90000), 416));

// Hand-worked: 1.4 x 0.0163 x 60000 = 0.02282 x 60000 = 1369.20
test('EI on 60,000 is 1369.20', () => near(eiEmployer(60000), 1369.2));

// Hand-worked: insurable pay stops at 68900, so 0.02282 x 68900 = 1572.30
test('EI on 90,000 stops at the 68,900 maximum: 1572.30', () => near(eiEmployer(90000), 1572.3));

// Hand-worked: payroll 640,000 is under the 1,000,000 exemption, so 0
test('EHT is zero when company payroll stays under 1,000,000', () => near(ehtOnPayroll(640000), 0));

// Hand-worked: the hire moves payroll from 1,140,000 to 1,200,000.
// EHT = 0.0195 x (200000 - 140000) = 0.0195 x 60000 = 1170
test('EHT caused by a 60,000 hire that lifts Ontario payroll to 1.2M is 1170', () => {
  const c = hireCost({ pay: 60000, hours: 1950, companyPayroll: 1200000, ontario: true });
  near(c.lines.eht, 1170);
});

// Hand-worked: 20 x 40 x 52 = 41,600 a year, 2,080 hours
test('hourly pay: 20/hour at 40 hours a week is 41,600 a year', () => {
  const r = annualPay({ basis: 'hourly', hourly: 20, hoursPerWeek: 40 });
  near(r.pay, 41600);
  near(r.hours, 2080);
});

// Vacation pay is pensionable and insurable: earnings = 60000 + 2400 = 62400.
// CPP (62400 - 3500) x 0.0595 = 3504.55; EI 62400 x 0.0163 x 1.4 = 1423.968; EHT 0 (payroll under exemption)
// Total: 60000 + 2400 + 3504.55 + 0 + 1423.968 + 0 + 3600 + 1800 = 72728.518
// pct of pay: 72728.518 / 60000 = 1.21214; per hour: 72728.518 / 1950 = 37.2967
test('default hire: 60,000 salary with benefits and other costs totals 72,728.52', () => {
  const { pay, hours } = annualPay({ salary: 60000 });
  const c = hireCost({ pay, hours, vacationPct: 4, companyPayroll: 640000, ontario: true, benefits: 3600, other: 1800 });
  near(c.lines.cpp, 3504.55);
  near(c.lines.ei, 1423.97);
  near(c.total, 72728.52);
  near(c.pctOfPay, 1.21214, 0.0001);
  near(c.perHour, 37.2967, 0.0001);
});

test('rates can be passed in: a 5% CPP rate on 60,000 gives 2825', () => {
  near(cppEmployer(60000, { ...RATES, cppRate: 0.05 }), 2825);
});

test('zero and negative inputs give no NaN and no percentage', () => {
  assert.equal(cppEmployer(3000), 0);
  assert.equal(annualPay({ salary: -5 }).pay, 0);
  const c = hireCost({ pay: 0, hours: 0, benefits: 500 });
  assert.equal(c.total, 500);
  assert.equal(c.pctOfPay, 0);
  assert.equal(c.perHour, 0);
  assert.ok(Object.values(c.lines).every(Number.isFinite));
});

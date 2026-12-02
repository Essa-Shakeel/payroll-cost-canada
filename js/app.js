// UI wiring for True Cost of a Hire (Canada).
import { $, readForm, onInput, money, pct, kpis, table, ready } from './ui.js';
import { donutChart } from './chart.js';
import { annualPay, hireCost } from './calc.js';

const LABELS = {
  pay: 'Gross pay',
  vacation: 'Vacation pay',
  cpp: 'CPP (employer)',
  cpp2: 'CPP2 (employer)',
  ei: 'EI (employer)',
  eht: 'EHT (Ontario)',
  benefits: 'Benefits',
  other: 'Equipment, software, training',
};

function render() {
  const f = readForm($('#inputs'));
  const { pay, hours } = annualPay({ basis: f.basis, salary: f.salary, hourly: f.hourly, hoursPerWeek: f.hoursPerWeek });
  const c = hireCost({
    pay,
    hours,
    vacationPct: f.vacationPct,
    ontario: f.province === 'ON',
    companyPayroll: f.payroll,
    benefits: f.benefits,
    other: f.other,
  });
  const L = c.lines;

  kpis($('#kpis'), [
    { label: 'Total cost per year', value: money(c.total, 0), tone: 'main' },
    { label: 'Cost as a share of pay', value: pct(c.pctOfPay, 1) },
    { label: 'Cost per hour worked', value: money(c.perHour) },
    { label: 'Added on top of pay', value: money(c.overhead, 0) },
  ]);

  $('#verdict').textContent = pay > 0
    ? `This hire costs ${money(c.total, 0)} a year, ${pct(c.pctOfPay - 1, 1)} more than the ${money(pay, 0)} pay. Budget the total, not the pay.`
    : 'Enter a salary or an hourly rate to see the employer cost.';

  const keys = Object.keys(LABELS);
  table($('#table'), ['Cost line', 'Per year', 'Share of total'],
    [
      ...keys.map((k) => [LABELS[k], money(L[k]), pct(L[k] / c.total, 1)]),
      ['Total', money(c.total), c.total > 0 ? '100.0%' : 'n/a'],
    ],
    { num: [1, 2] });

  const shown = keys.filter((k) => L[k] > 0);
  donutChart($('#chart'), {
    labels: shown.map((k) => LABELS[k]),
    data: shown.map((k) => L[k]),
    y: (v) => money(v, 0),
    center: money(c.total, 0),
  });
}

onInput($('#inputs'), render);
render();
ready();

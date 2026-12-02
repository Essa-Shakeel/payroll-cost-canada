# True Cost of a Hire (Canada)

A $60,000 salary costs more than $60,000. See the employer's real cost with CPP, EI, EHT and vacation pay.

**Live demo: [essa-shakeel.github.io/payroll-cost-canada/](https://essa-shakeel.github.io/payroll-cost-canada/)**

[![True Cost of a Hire (Canada) screenshot](assets/preview.png)](https://essa-shakeel.github.io/payroll-cost-canada/)

[![tests](https://github.com/Essa-Shakeel/payroll-cost-canada/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/payroll-cost-canada/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #9 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Business & Freelance.

## Features

- Turns a salary or hourly rate into the full yearly employer cost
- Works out employer CPP, CPP2 and EI with the 2026 limits, in one editable RATES block
- Adds Ontario EHT only for the payroll above the $1,000,000 exemption
- Shows vacation pay, benefits and equipment as separate lines with a donut chart
- Gives cost as a share of pay and cost per hour worked

## How it works

CPP is `5.95% x (min(pay, 74600) - 3500)`, CPP2 is `4% x (min(pay, 85000) - 74600)`, and EI is `1.4 x 1.63% x min(pay, 68900)`. EHT is `1.95% x (payroll - 1,000,000)`, counted only as the increase caused by the hire. Cost per hour is the total cost divided by hours a week x 52.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/payroll-cost-canada.git
cd payroll-cost-canada
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)

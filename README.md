# ctc-in-hand

A free salary calculator for Indian websites. It turns yearly CTC into monthly in-hand pay under the new tax regime (FY 2026-27).

One small file. No sign-up, tracking, cookies or calls to other servers.

## Use it

Put `ctc-in-hand.js` on your site, then paste this where the calculator should appear:

```html
<ctc-in-hand></ctc-in-hand>
<script src="/ctc-in-hand.js"></script>
```

In WordPress, use a Custom HTML block.

## Options

| Option | What it does | Default |
|---|---|---|
| `ctc="1500000"` | Starting CTC in rupees a year | 1200000 |
| `basic="50"` | Basic pay as % of CTC | 40 |
| `pt="2500"` | Professional tax a year | 2400 |
| `style="--ctc-color:#8a2be2"` | Your colour | green |
| `credit` | Shows a small "Calculator by ProfiCalc" line | off |

The credit line is your choice. The calculator works the same without it.

## Use only the maths

```js
ctcInHand.calculate({ ctc: 1200000, basicPct: 40, pf: 'cap', pt: 2400 });
// { inHandMonth, taxYear, pfMonth, grossYear }
```

## What it counts

- New regime slabs, Rs 75,000 standard deduction, the Section 87A rebate up to Rs 12 lakh with marginal relief, surcharge with marginal relief, and 4% cess.
- Employee and employer PF at 12%, capped at Rs 25,000 of monthly pay, on full basic pay, or none.
- Professional tax.

It leaves out the old regime, gratuity, insurance, bonus and other company deductions. Many offers include gratuity in CTC, so real pay can be lower. It is an estimate, not tax advice.

## After a Union Budget

All rates sit in `RULES` at the top of the file. Change them there.

## Check it

Open `test.html` in a browser. It compares the calculator with 420 results worked out separately in Python.

MIT License. Found a wrong number? Please open an issue with the CTC and the result you expected.

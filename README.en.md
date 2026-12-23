# Mo Tech Salary Calculator

Work out your net pay from the gross: insurance, progressive tax and exemption — every step visible, every rate editable.

**[Live demo](https://motechacademyeg.github.io/motech-salary-calculator/)** — or download the repo and open `index.html`.

---

## The problem

"What's the gross and what's the net?" comes up with every job offer and every raise. The calculators online are
outdated, hide the rates they use, or compute in a way you cannot check.

This tool shows the whole calculation: the insurance base used, the exemption, the taxable amount, and the tax
**bracket by bracket** — with every rate in an editable field.

## What it does

- **Monthly or yearly**: enter whichever you have; get both.
- **Insurance with a minimum and maximum base**: below the minimum or above the maximum is handled correctly.
- **Progressive tax**: each bracket applies only to the slice inside it, shown in a table.
- **Exemption and extra deductions**.
- **Total burden**: the share of your gross that is deducted.
- **Every rate is editable**, labelled as a value rather than a legal rule.

## Usage

1. Enter the gross and pick monthly or yearly.
2. Adjust the rates if you have different official numbers.
3. Read the result and the breakdown.

## Tests

```bash
node --test
```

19 tests on Node's built-in runner: rounding, insurance clamping (below/above/inside), progressive tax
(86,800 → 7,110 with hand-checked brackets, and 1.3M across seven brackets), 10,000 monthly netting 8,307.50,
3,000 with no tax, monthly and yearly agreeing, a zero salary, the effect of the exemption and extra deductions,
currency formatting, parsing and sorting brackets from text and rejecting bad input, and input validation.

## Project layout

```
index.html      UI
app.js          Wiring and rendering
salary.js       The maths: insurance, brackets, net
salary.test.js  Tests
```

## Honest notes

- **The default rates are defaults, not law.** Rules change, and some details (personal reliefs, contributions,
  exempt allowances) are not modelled. Check official figures before deciding anything.
- **The whole salary is treated as taxable**. Exempt allowances, if any, have to be removed from the gross by hand.
- **No saving, no multiple profiles**; one page that calculates and explains.
- This is not tax or legal advice.

## License

MIT.

## Contributing

Issues are welcome. Run `node --test` before a pull request.

**All tools in one place:** [Mo Tech tools hub](https://motechacademyeg.github.io/motech-tools/)

---

Part of the [Mo Tech tools program](https://github.com/motechacademyeg) — free, open-source tools for Arabic content.

**العربية:** [README.md](README.md)

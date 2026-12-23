import {
  bracketsToText,
  computeNet,
  DEFAULT_BRACKETS,
  formatMoney,
  parseBrackets,
  validateInput,
} from './salary.js';

const $ = (id) => document.getElementById(id);

$('brackets').value = bracketsToText(DEFAULT_BRACKETS);

function num(id) {
  return Number($(id).value) || 0;
}

function render() {
  const errorBox = $('error');
  errorBox.hidden = true;
  errorBox.textContent = '';

  const input = {
    gross: num('gross'),
    period: $('period').value,
    insuranceRate: num('insurance-rate'),
    insuranceMin: num('insurance-min'),
    insuranceMax: num('insurance-max'),
    exemption: num('exemption'),
    extraDeductions: num('extra'),
  };

  const problems = validateInput(input);
  if (problems.length) {
    errorBox.hidden = false;
    errorBox.textContent = problems.join(' · ');
    return;
  }

  let brackets;
  try {
    brackets = parseBrackets($('brackets').value, DEFAULT_BRACKETS);
  } catch {
    errorBox.hidden = false;
    errorBox.textContent = 'صيغة الشرائح غلط. كل سطر لازم يكون: الرقم ثم النسبة، مثل 55000 10';
    return;
  }

  const result = computeNet({ ...input, brackets });

  $('net-monthly').textContent = formatMoney(result.monthlyNet);
  $('net-annual').textContent = `سنوي: ${formatMoney(result.annualNet)} · الإجمالي السنوي ${formatMoney(result.annualGross)}`;

  const rows = [
    ['الإجمالي الشهري', formatMoney(result.monthlyGross)],
    ['التأمين الشهري', `− ${formatMoney(result.insurance.monthly)}`],
    ['التأمين السنوي', `− ${formatMoney(result.insurance.annual)}`],
    ['الإعفاء', `− ${formatMoney(result.exemption)}`],
    ...(result.extra > 0 ? [['خصومات إضافية', `− ${formatMoney(result.extra)}`]] : []),
    ['الوعاء الخاضع للضريبة (سنوي)', formatMoney(result.taxable)],
    ['الضريبة السنوية', `− ${formatMoney(result.tax)}`],
    ['الضريبة الشهرية', `− ${formatMoney(result.monthlyTax)}`],
    ['الصافي السنوي', formatMoney(result.annualNet)],
  ];

  const summary = $('summary');
  summary.textContent = '';
  for (const [label, value] of rows) {
    const tr = document.createElement('tr');
    const td1 = document.createElement('td');
    td1.textContent = label;
    const td2 = document.createElement('td');
    td2.className = 'num';
    td2.textContent = value;
    tr.append(td1, td2);
    summary.append(tr);
  }

  const body = $('brackets-body');
  body.textContent = '';
  if (!result.breakdown.length) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 4;
    td.style.color = '#5d6b7d';
    td.textContent = 'مفيش ضريبة على الرقم ده بالنسب الحالية.';
    tr.append(td);
    body.append(tr);
  } else {
    for (const slice of result.breakdown) {
      const tr = document.createElement('tr');
      const range = document.createElement('td');
      range.textContent = `${formatMoney(slice.from)} — ${formatMoney(slice.to)}`;
      const amount = document.createElement('td');
      amount.className = 'num';
      amount.textContent = formatMoney(slice.amount);
      const rate = document.createElement('td');
      rate.className = 'num';
      rate.textContent = `${slice.rate}%`;
      const tax = document.createElement('td');
      tax.className = 'num';
      tax.textContent = formatMoney(slice.tax);
      tr.append(range, amount, rate, tax);
      body.append(tr);
    }
  }

  const chips = $('chips');
  chips.textContent = '';
  for (const [text, value] of [
    ['العبء الكلي على الإجمالي', `${result.effectiveRate}%`],
    ['وعاء التأمين المستخدم', formatMoney(result.insurance.base)],
    ['نسبة التأمين', `${result.insurance.rate}%`],
  ]) {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = `${text}: ${value}`;
    chips.append(chip);
  }
}

for (const id of ['gross', 'period', 'insurance-rate', 'insurance-min', 'insurance-max', 'exemption', 'extra', 'brackets']) {
  $(id).addEventListener('input', render);
  $(id).addEventListener('change', render);
}

render();

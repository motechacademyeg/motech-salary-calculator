/* حسابات الراتب — منطق نقي. كل النسب قابلة للتعديل ومش استشارة ضريبية. */

export const DEFAULT_BRACKETS = [
  { upTo: 40000, rate: 0 },
  { upTo: 55000, rate: 10 },
  { upTo: 70000, rate: 15 },
  { upTo: 200000, rate: 20 },
  { upTo: 400000, rate: 22.5 },
  { upTo: 1200000, rate: 25 },
  { upTo: Infinity, rate: 27.5 },
];

export const DEFAULTS = {
  gross: 10000,
  period: 'monthly',
  insuranceRate: 11,
  insuranceMin: 2000,
  insuranceMax: 12600,
  exemption: 20000,
  extraDeductions: 0,
  brackets: DEFAULT_BRACKETS,
};

export function round2(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.round((number + Number.EPSILON) * 100) / 100;
}

export function clamp(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.min(Math.max(number, min), max);
}

/** ضريبة تصاعدية: كل شريحة بتتحسب على الجزء اللي جواها بس. */
export function progressiveTax(amount, brackets = DEFAULT_BRACKETS) {
  const total = Math.max(0, Number(amount) || 0);
  let lower = 0;
  let tax = 0;
  const breakdown = [];

  for (const bracket of brackets) {
    const upper = Number(bracket.upTo);
    const rate = Number(bracket.rate) || 0;
    const top = Number.isFinite(upper) ? upper : Infinity;
    if (total <= lower) break;
    const slice = Math.min(total, top) - lower;
    if (slice > 0) {
      const sliceTax = round2((slice * rate) / 100);
      tax = round2(tax + sliceTax);
      breakdown.push({ from: lower, to: Math.min(total, top), rate, amount: round2(slice), tax: sliceTax });
    }
    lower = top;
    if (!Number.isFinite(top)) break;
  }

  return { tax, breakdown };
}

export function insuranceFor(monthlyGross, options = {}) {
  const rate = Number(options.rate ?? DEFAULTS.insuranceRate);
  if (!(Number(monthlyGross) > 0)) return { base: 0, rate, monthly: 0, annual: 0 };
  const min = Number(options.min ?? DEFAULTS.insuranceMin);
  const max = Number(options.max ?? DEFAULTS.insuranceMax);
  const base = clamp(monthlyGross, min, max);
  const monthly = round2((base * rate) / 100);
  return { base: round2(base), rate, monthly, annual: round2(monthly * 12) };
}

export function computeNet(input = {}) {
  const gross = Math.max(0, Number(input.gross) || 0);
  const period = input.period === 'yearly' ? 'yearly' : 'monthly';
  const monthlyGross = period === 'monthly' ? gross : round2(gross / 12);
  const annualGross = round2(monthlyGross * 12);

  const insurance = insuranceFor(monthlyGross, {
    rate: input.insuranceRate ?? DEFAULTS.insuranceRate,
    min: input.insuranceMin ?? DEFAULTS.insuranceMin,
    max: input.insuranceMax ?? DEFAULTS.insuranceMax,
  });

  const exemption = Math.max(0, Number(input.exemption ?? DEFAULTS.exemption) || 0);
  const extra = Math.max(0, Number(input.extraDeductions) || 0);
  const taxable = round2(Math.max(0, annualGross - insurance.annual - exemption - extra));
  const { tax, breakdown } = progressiveTax(taxable, input.brackets || DEFAULT_BRACKETS);

  const annualNet = round2(annualGross - insurance.annual - tax);
  return {
    period,
    monthlyGross,
    annualGross,
    insurance,
    exemption,
    extra,
    taxable,
    tax,
    breakdown,
    annualNet,
    monthlyNet: round2(annualNet / 12),
    monthlyTax: round2(tax / 12),
    effectiveRate: annualGross > 0 ? round2(((insurance.annual + tax) / annualGross) * 100) : 0,
  };
}

export function formatMoney(value, { currency = 'ج.م', arabicDigits = true } = {}) {
  const amount = round2(value);
  const [whole, fraction] = amount.toFixed(2).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
  let text = `${grouped}٫${fraction}`;
  if (arabicDigits) text = text.replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
  return `${text} ${currency}`;
}

export function parseBrackets(text, fallback = DEFAULT_BRACKETS) {
  const rows = String(text ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  if (!rows.length) return fallback;
  const brackets = [];
  for (const row of rows) {
    const [upToRaw, rateRaw] = row.split(/[,،\s]+/);
    const upTo = upToRaw === '∞' || upToRaw === '*' ? Infinity : Number(upToRaw);
    const rate = Number(rateRaw);
    if (!Number.isFinite(rate) || (upToRaw !== '∞' && upToRaw !== '*' && !Number.isFinite(upTo))) {
      throw new Error('bad_brackets');
    }
    brackets.push({ upTo, rate });
  }
  brackets.sort((a, b) => a.upTo - b.upTo);
  return brackets;
}

export function bracketsToText(brackets = DEFAULT_BRACKETS) {
  return brackets
    .map((bracket) => `${Number.isFinite(bracket.upTo) ? bracket.upTo : '∞'} ${bracket.rate}`)
    .join('\n');
}

export function validateInput(input = {}) {
  const problems = [];
  const gross = Number(input.gross);
  if (!Number.isFinite(gross) || gross < 0) problems.push('الراتب لازم يكون رقم أكبر من صفر');
  const rate = Number(input.insuranceRate);
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) problems.push('نسبة التأمين لازم تكون بين ٠ و١٠٠');
  const min = Number(input.insuranceMin);
  const max = Number(input.insuranceMax);
  if (Number.isFinite(min) && Number.isFinite(max) && min > max) problems.push('الحد الأدنى للتأمين أكبر من الحد الأقصى');
  return problems;
}

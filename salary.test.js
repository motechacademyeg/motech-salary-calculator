import test from 'node:test';
import assert from 'node:assert/strict';

import {
  bracketsToText,
  clamp,
  computeNet,
  DEFAULT_BRACKETS,
  formatMoney,
  insuranceFor,
  parseBrackets,
  progressiveTax,
  round2,
  validateInput,
} from './salary.js';

test('round2 بيقرّب لكسرين', () => {
  assert.equal(round2(100.005), 100.01);
  assert.equal(round2('x'), 0);
});

test('clamp بيحدّ القيمة', () => {
  assert.equal(clamp(500, 2000, 12600), 2000);
  assert.equal(clamp(50000, 2000, 12600), 12600);
  assert.equal(clamp(5000, 2000, 12600), 5000);
});

test('الضريبة التصاعدية: صفر تحت أول حد', () => {
  const result = progressiveTax(30000);
  assert.equal(result.tax, 0);
});

test('الضريبة التصاعدية: ٨٦٬٨٠٠ = ٧٬١١٠', () => {
  const result = progressiveTax(86800);
  assert.equal(result.tax, 7110);
  assert.equal(result.breakdown.length, 4);
  assert.equal(result.breakdown[1].tax, 1500);
  assert.equal(result.breakdown[2].tax, 2250);
  assert.equal(result.breakdown[3].tax, 3360);
});

test('الضريبة التصاعدية: مبلغ في آخر شريحة', () => {
  const result = progressiveTax(1300000);
  const expected = 0 + 1500 + 2250 + 26000 + 45000 + 200000 + 27500;
  assert.equal(result.tax, expected);
});

test('التأمين بيستخدم الراتب الفعلي جوه الحدود', () => {
  const insurance = insuranceFor(10000, { rate: 11, min: 2000, max: 12600 });
  assert.equal(insurance.base, 10000);
  assert.equal(insurance.monthly, 1100);
  assert.equal(insurance.annual, 13200);
});

test('التأمين بيستخدم الحد الأدنى لو الراتب أقل', () => {
  const insurance = insuranceFor(1000, { rate: 11, min: 2000, max: 12600 });
  assert.equal(insurance.base, 2000);
  assert.equal(insurance.monthly, 220);
});

test('التأمين بيستخدم الحد الأقصى لو الراتب أعلى', () => {
  const insurance = insuranceFor(50000, { rate: 11, min: 2000, max: 12600 });
  assert.equal(insurance.base, 12600);
  assert.equal(insurance.monthly, 1386);
});

test('صافي راتب ١٠٬٠٠٠ شهري = ٨٬٣٠٧٫٥٠', () => {
  const result = computeNet({ gross: 10000, period: 'monthly' });
  assert.equal(result.annualGross, 120000);
  assert.equal(result.insurance.annual, 13200);
  assert.equal(result.taxable, 86800);
  assert.equal(result.tax, 7110);
  assert.equal(result.annualNet, 99690);
  assert.equal(result.monthlyNet, 8307.5);
});

test('صافي راتب ٣٬٠٠٠ شهري من غير ضريبة', () => {
  const result = computeNet({ gross: 3000, period: 'monthly' });
  assert.equal(result.taxable, 12040);
  assert.equal(result.tax, 0);
  assert.equal(result.monthlyNet, 2670);
});

test('نفس الراتب بالسنوي بيدي نفس النتيجة', () => {
  const monthly = computeNet({ gross: 10000, period: 'monthly' });
  const yearly = computeNet({ gross: 120000, period: 'yearly' });
  assert.equal(monthly.monthlyNet, yearly.monthlyNet);
  assert.equal(monthly.tax, yearly.tax);
});

test('راتب صفر بيرجع أصفار', () => {
  const result = computeNet({ gross: 0 });
  assert.equal(result.tax, 0);
  assert.equal(result.annualNet, 0);
  assert.equal(result.effectiveRate, 0);
});

test('الإعفاء بيقلل الضريبة', () => {
  const without = computeNet({ gross: 20000, exemption: 0 });
  const withExemption = computeNet({ gross: 20000, exemption: 20000 });
  assert.ok(withExemption.tax < without.tax);
  assert.equal(withExemption.taxable, round2(without.taxable - 20000));
});

test('خصومات إضافية بتقلل الوعاء الضريبي', () => {
  const base = computeNet({ gross: 15000 });
  const withExtra = computeNet({ gross: 15000, extraDeductions: 10000 });
  assert.equal(withExtra.taxable, round2(base.taxable - 10000));
});

test('formatMoney بأرقام عربية وفواصل', () => {
  assert.equal(formatMoney(8307.5), '٨٬٣٠٧٫٥٠ ج.م');
  assert.equal(formatMoney(0), '٠٫٠٠ ج.م');
});

test('parseBrackets بيقرأ ويرتب', () => {
  const brackets = parseBrackets('55000 10\n40000 0\n∞ 27.5');
  assert.deepEqual(brackets.map((b) => b.rate), [0, 10, 27.5]);
  assert.equal(brackets[2].upTo, Infinity);
});

test('parseBrackets بيرفض الغلط وبيرجع الافتراضي للفاضي', () => {
  assert.throws(() => parseBrackets('كلام'), /bad_brackets/);
  assert.equal(parseBrackets('').length, DEFAULT_BRACKETS.length);
});

test('bracketsToText وبعدها parseBrackets بيرجعوا نفس الحاجة', () => {
  const text = bracketsToText(DEFAULT_BRACKETS);
  const back = parseBrackets(text);
  assert.equal(back.length, DEFAULT_BRACKETS.length);
  assert.equal(back[back.length - 1].rate, 27.5);
});

test('validateInput بيشتكي من المدخلات الغلط', () => {
  assert.ok(validateInput({ gross: -5 }).length > 0);
  assert.ok(validateInput({ gross: 1000, insuranceRate: 150 }).length > 0);
  assert.ok(validateInput({ gross: 1000, insuranceMin: 5000, insuranceMax: 2000 }).length > 0);
  assert.deepEqual(validateInput({ gross: 1000, insuranceRate: 11, insuranceMin: 2000, insuranceMax: 12600 }), []);
});

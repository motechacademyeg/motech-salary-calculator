# المساهمة · Contributing

- بلاغ حسابي: اكتب الراتب والنسب والإعفاء، والنتيجة اللي ظهرت، والنتيجة الصح.
- الحساب كله في `salary.js`؛ أي تغيير لازم يبقى معاه اختبار بأرقام محسوبة بالإيد.
- أي تغيير في النسب الافتراضية لازم يوضّح في الـREADME إنها قيم افتراضية مش نص قانوني.
- شغّل `node --test` قبل أي Pull Request.
- مفيش مكتبات خارجية ولا خطوة بناء.

- Math bug: include the salary, rates and exemption, the result you got, and the correct one.
- All maths lives in `salary.js`; every change needs a test with hand-calculated numbers.
- Any change to the default rates must state in the README that they are defaults, not law.
- Run `node --test` before a pull request.
- No external dependencies, no build step.

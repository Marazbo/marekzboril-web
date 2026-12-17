const fields = [...document.querySelectorAll('.calculator input')];
const result = document.querySelector('#result');
const money = new Intl.NumberFormat('cs-CZ', {
  style: 'currency', currency: 'CZK', maximumFractionDigits: 0
});

function payment(amount, percent, months) {
  const rate = percent / 1200;
  if (rate === 0) return amount / months;
  return amount * rate / -Math.expm1(-months * Math.log1p(rate));
}

function calculate() {
  const [amount, percent, years, extraMonths] = fields.map((field, i) => {
    const raw = field.value.trim();
    const pattern = i === 1 ? /^\d+(?:[.,]\d{1,3})?$/ : i === 0 ? /^(?:\d+|\d{1,3}(?:\s\d{3})+)$/ : /^\d+$/;
    const value = Number(raw.replace(/\s/g, '').replace(',', '.'));
    const valid = pattern.test(raw) && value >= Number(field.dataset.min) && value <= Number(field.dataset.max);
    field.setAttribute('aria-invalid', String(!valid));
    document.getElementById(field.id + '-error').hidden = valid;
    return value;
  });
  const months = years * 12 + extraMonths;
  const badTerm = fields.slice(2).every(f => f.getAttribute('aria-invalid') === 'false')
    && (months < 1 || months > 600);
  document.querySelector('#term-error').hidden = !badTerm;
  const invalid = badTerm || fields.some(field => field.matches('[aria-invalid="true"]'));
  document.querySelector('#duration').textContent = invalid ? '' : 'Počet splátek: ' + months;
  result.hidden = invalid;
  document.querySelector('#warning').hidden = !invalid;
  if (invalid) return;

  const monthly = payment(amount, percent, months);
  const total = monthly * months;
  const higher = payment(amount, percent + 1, months);
  for (const [id, value] of Object.entries({
    monthly, total, interest: Math.max(0, total - amount), higher
  })) {
    document.getElementById(id).textContent = money.format(value);
  }
}

fields.forEach(field => field.addEventListener('input', calculate));
document.querySelector('#amount').addEventListener('blur', event => {
  if (event.target.getAttribute('aria-invalid') === 'false') {
    event.target.value = Number(event.target.value.replace(/\s/g, '')).toLocaleString('cs-CZ');
  }
});
window.addEventListener('pageshow', calculate);
calculate();
document.querySelector('.calculator').hidden = false;

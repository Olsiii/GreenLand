/**
 * checkout.js
 * Payment form validation and order processing.
 * Only fields present in the DOM are validated (cart page uses card fields only).
 */

const VALIDATORS = {
  firstName:  { required: true,  label: 'First name',      validate: v => v.trim().length >= 2 },
  lastName:   { required: true,  label: 'Last name',       validate: v => v.trim().length >= 2 },
  email:      { required: true,  label: 'Email address',   validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
  phone:      { required: true,  label: 'Phone number',    validate: v => /^[\+\d\s\-\(\)]{7,20}$/.test(v.trim()) },
  address:    { required: true,  label: 'Street address',  validate: v => v.trim().length >= 5 },
  city:       { required: true,  label: 'City',            validate: v => v.trim().length >= 2 },
  zip:        { required: true,  label: 'ZIP code',        validate: v => /^\d{4,10}$/.test(v.trim()) },
  cardName:   { required: true,  label: 'Name on card',    validate: v => v.trim().length >= 3 },
  cardNumber: { required: true,  label: 'Card number',     validate: validateCardNumber },
  expiry:     { required: true,  label: 'Expiration date', validate: validateExpiry },
  cvv:        { required: true,  label: 'CVV',             validate: v => /^\d{3,4}$/.test(v.trim()) },
};

function validateCardNumber(value) {
  const digits = value.replace(/\D/g, '');
  return /^\d{16}$/.test(digits);
}

function validateExpiry(value) {
  const match = value.trim().match(/^(\d{2})\/(\d{2})$/);
  if (!match) return false;
  const month = parseInt(match[1], 10);
  const year  = parseInt('20' + match[2], 10);
  if (month < 1 || month > 12) return false;
  const now  = new Date();
  const exp  = new Date(year, month, 0);
  return exp >= now;
}

function _activeFieldIds() {
  return Object.keys(VALIDATORS).filter((id) => document.getElementById(id));
}

function validateField(fieldId) {
  const rule    = VALIDATORS[fieldId];
  const input   = document.getElementById(fieldId);
  const errorEl = document.getElementById(fieldId + 'Error');
  if (!input || !rule) return true;

  const value = input.value;

  if (rule.required && !value.trim()) {
    _setFieldError(input, errorEl, `${rule.label} is required.`);
    return false;
  }
  if (value.trim() && !rule.validate(value)) {
    _setFieldError(input, errorEl, `Please enter a valid ${rule.label.toLowerCase()}.`);
    return false;
  }

  _clearFieldError(input, errorEl);
  return true;
}

function validateForm() {
  let valid = true;
  for (const fieldId of _activeFieldIds()) {
    if (!validateField(fieldId)) valid = false;
  }
  return valid;
}

function _setFieldError(input, errorEl, message) {
  input.classList.add('input--error');
  if (errorEl) errorEl.textContent = message;
}

function _clearFieldError(input, errorEl) {
  input.classList.remove('input--error');
  if (errorEl) errorEl.textContent = '';
}

function initCardNumberMask() {
  const input = document.getElementById('cardNumber');
  if (!input) return;
  input.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\D/g, '').slice(0, 16);
    e.target.value = val.replace(/(.{4})/g, '$1 ').trim();
  });
}

function initExpiryMask() {
  const input = document.getElementById('expiry');
  if (!input) return;
  input.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (val.length > 2) val = val.slice(0, 2) + '/' + val.slice(2);
    e.target.value = val;
  });
}

function processOrder(formData) {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.info('Order processed:', formData);
      resolve({ success: true, orderId: 'GL-' + Date.now() });
    }, 1200);
  });
}

function collectFormData() {
  const data = {};
  for (const fieldId of _activeFieldIds()) {
    const el = document.getElementById(fieldId);
    if (el) data[fieldId] = el.value.trim();
  }
  return data;
}

function resetForm() {
  const form = document.getElementById('checkoutForm');
  if (form) form.reset();
  for (const fieldId of _activeFieldIds()) {
    const input   = document.getElementById(fieldId);
    const errorEl = document.getElementById(fieldId + 'Error');
    if (input) input.classList.remove('input--error');
    if (errorEl) errorEl.textContent = '';
  }
}

function initCheckout() {
  initCardNumberMask();
  initExpiryMask();

  for (const fieldId of _activeFieldIds()) {
    const input = document.getElementById(fieldId);
    if (!input) continue;
    input.addEventListener('blur', () => validateField(fieldId));
    input.addEventListener('input', () => {
      const errorEl = document.getElementById(fieldId + 'Error');
      if (errorEl && errorEl.textContent) {
        _clearFieldError(input, errorEl);
      }
    });
  }
}

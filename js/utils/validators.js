// Form validation: each validator returns error message string or null if valid
const VALIDATORS = {
  required: function (value) {
    const str = String(value || '').trim();
    return str.length === 0 ? 'This field is required.' : null;
  },

  email: function (value) {
    const str = String(value || '').trim();
    if (str.length === 0) return 'Email is required.';
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(str) ? null : 'Please enter a valid email.';
  },

  minLength: function (min) {
    return function (value) {
      const str = String(value || '');
      return str.length >= min ? null : 'Minimum ' + min + ' characters.';
    };
  },

  password: function (value) {
    const str = String(value || '').trim();
    if (str.length === 0) return 'Password is required.';
    if (str.length < 6) return 'Password must be at least 6 characters.';
    return null;
  },

  capacity: function (value, max) {
    const num = Number(value);
    if (isNaN(num)) return 'Capacity must be a valid number.';
    if (num <= 0) return 'Capacity must be greater than 0.';
    if (num > max) return 'Maximum allowed capacity is ' + max + '.';
    return null;
  },

  futureDate: function (value) {
    const str = String(value || '').trim();
    if (str.length === 0) return 'Date is required.';
    const date = new Date(str);
    if (isNaN(date.getTime())) return 'Invalid date.';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) return 'Date must be today or in the future.';
    return null;
  }
};

// Runs rules on value; returns first error message or null
export function validate(value, rules) {
  if (!Array.isArray(rules)) rules = [rules];
  for (let i = 0; i < rules.length; i++) {
    const rule = rules[i];
    const fn = typeof rule === 'function' ? rule : VALIDATORS[rule];
    if (typeof fn !== 'function') continue;
    const error = fn(value);
    if (error) return error;
  }
  return null;
}

// Validates object against schema (field -> rules); returns { valid, errors }
export function validateForm(data, schema) {
  const errors = {};
  for (const field in schema) {
    const error = validate(data[field], schema[field]);
    if (error) errors[field] = error;
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors: errors
  };
}

export { VALIDATORS };

// Register view: form, validation, call auth service, then redirect to events or show error
import { register } from '../services/authService.js';
import { validateForm, VALIDATORS } from '../utils/validators.js';
import { showSuccess, showError } from '../utils/alert.js';
import { navigateTo, updateHeader } from '../router.js';

const schema = {
  name: [VALIDATORS.required, VALIDATORS.minLength(2)],
  email: [VALIDATORS.required, VALIDATORS.email],
  password: [VALIDATORS.required, VALIDATORS.password]
};

export default function renderRegister(container) {
  // Build register form HTML
  container.innerHTML = `
    <div class="row justify-content-center min-vh-50 py-5">
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card shadow-sm">
          <div class="card-body p-4">
            <h1 class="h4 mb-4 text-center">Sign up</h1>
            <form id="form-register" novalidate>
              <div class="mb-3">
                <label for="register-name" class="form-label">Name</label>
                <input type="text" id="register-name" name="name" class="form-control" autocomplete="name" required>
                <span class="invalid-feedback-custom d-block" id="error-name"></span>
              </div>
              <div class="mb-3">
                <label for="register-email" class="form-label">Email</label>
                <input type="email" id="register-email" name="email" class="form-control" autocomplete="email" required>
                <span class="invalid-feedback-custom d-block" id="error-email"></span>
              </div>
              <div class="mb-3">
                <label for="register-password" class="form-label">Password</label>
                <input type="password" id="register-password" name="password" class="form-control" autocomplete="new-password" required>
                <span class="invalid-feedback-custom d-block" id="error-password"></span>
              </div>
              <button type="submit" class="btn btn-primary w-100">Sign up</button>
            </form>
            <p class="mt-3 mb-0 text-center text-muted small">
              Already have an account? <a href="#/login" data-link>Log in</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `;

  const form = document.getElementById('form-register');
  const errorName = document.getElementById('error-name');
  const errorEmail = document.getElementById('error-email');
  const errorPassword = document.getElementById('error-password');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorName.textContent = '';
    errorEmail.textContent = '';
    errorPassword.textContent = '';

    const data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      password: form.password.value
    };

    // Validate before calling API
    const result = validateForm(data, schema);
    if (!result.valid) {
      if (result.errors.name) errorName.textContent = result.errors.name;
      if (result.errors.email) errorEmail.textContent = result.errors.email;
      if (result.errors.password) errorPassword.textContent = result.errors.password;
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;

    try {
      await register(data);
      updateHeader();
      showSuccess('Your account has been created successfully.');
      navigateTo('/events');
    } catch (err) {
      showError(err.message || 'Registration failed.');
      errorEmail.textContent = err.message || 'Could not create account.';
    } finally {
      btn.disabled = false;
    }
  });

  // Handle link clicks for SPA navigation (e.g. Log in)
  container.querySelectorAll('[data-link]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo(link.getAttribute('href').slice(1));
    });
  });
}
